const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Configuração do banco de dados
const dbConfig = {
  host: '10.82.4.36',
  user: 'phonebook',
  password: 'koobenohp',
  database: 'asterisk',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

// Criar pool de conexões
const pool = mysql.createPool(dbConfig);

// Rota para buscar usuários com filtro
app.get('/api/users', async (req, res) => {
  try {
    const { search } = req.query;
    console.log('📞 Buscando usuários...', search ? `Filtro: ${search}` : '');

    const connection = await pool.getConnection();

    let query = 'SELECT extension, name FROM users';
    let params = [];

    if (search) {
      query += ' WHERE (name LIKE ? OR extension LIKE ?)';
      params = [`%${search}%`, `%${search}%`];
    }

    query += ' ORDER BY name ASC';

    const [rows] = await connection.execute(query, params);
    connection.release();

    console.log(`✅ ${rows.length} usuários encontrados`);

    res.json({
      success: true,
      data: rows,
      count: rows.length
    });

  } catch (error) {
    console.error('❌ Erro no servidor:', error);
    
    // Se der erro com as colunas, tenta descobrir automaticamente
    if (error.code === 'ER_BAD_FIELD_ERROR') {
      try {
        const connection = await pool.getConnection();
        
        // Descobrir colunas disponíveis
        const [columns] = await connection.execute(
          `SELECT COLUMN_NAME 
           FROM INFORMATION_SCHEMA.COLUMNS 
           WHERE TABLE_NAME = 'users' AND TABLE_SCHEMA = 'asterisk'`
        );
        
        const columnNames = columns.map(col => col.COLUMN_NAME);
        console.log('🔍 Colunas disponíveis:', columnNames);
        
        // Tentar encontrar colunas equivalentes
        const nameColumn = columnNames.find(col => 
          col.toLowerCase().includes('name') || 
          col.toLowerCase().includes('nome')
        );
        
        const extensionColumn = columnNames.find(col => 
          col.toLowerCase().includes('extension') || 
          col.toLowerCase().includes('ramal') ||
          col.toLowerCase().includes('number')
        );
        
        let selectColumns = [];
        if (nameColumn && extensionColumn) {
          selectColumns = [extensionColumn, nameColumn];
        } else if (columnNames.length >= 2) {
          selectColumns = columnNames.slice(0, 2);
        } else {
          selectColumns = columnNames;
        }
        
        const { search } = req.query;
        let query = `SELECT ${selectColumns.join(', ')} FROM users`;
        let params = [];

        if (search) {
          query += ' WHERE (';
          const conditions = selectColumns.map(col => `${col} LIKE ?`);
          query += conditions.join(' OR ');
          query += ')';
          params = selectColumns.map(() => `%${search}%`);
        }

        query += ' ORDER BY ' + (selectColumns[1] || selectColumns[0]) + ' ASC';

        const [rows] = await connection.execute(query, params);
        connection.release();

        // Renomear as colunas para o frontend
        const formattedData = rows.map(row => ({
          extension: row[selectColumns[0]],
          name: row[selectColumns[1]] || row[selectColumns[0]]
        }));

        res.json({
          success: true,
          data: formattedData,
          count: formattedData.length,
          note: 'Colunas adaptadas automaticamente'
        });
      } catch (fallbackError) {
        res.status(500).json({
          success: false,
          error: 'Erro ao buscar usuários',
          message: fallbackError.message
        });
      }
    } else {
      res.status(500).json({
        success: false,
        error: 'Erro interno do servidor',
        message: error.message
      });
    }
  }
});

// Rota de health check
app.get('/api/health', async (req, res) => {
  try {
    const connection = await pool.getConnection();
    connection.release();

    res.json({ 
      status: 'OK', 
      message: 'Servidor e banco de dados funcionando',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    res.status(500).json({
      status: 'ERROR',
      message: 'Erro na conexão com o banco',
      error: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📞 API Phonebook disponível em: http://localhost:${PORT}/api`);
  console.log(`🔍 Search: http://localhost:${PORT}/api/users?search=joao`);
});