import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';
import LOGO from './brasao.png'
import LogoRepublica from './REPUBLICA.png'

const API_BASE_URL = 'http://localhost:5000/api';

function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async (search = '') => {
    try {
      setLoading(true);
      setError(null);
      
      const url = search 
        ? `${API_BASE_URL}/users?search=${encodeURIComponent(search)}`
        : `${API_BASE_URL}/users`;
      
      const response = await axios.get(url);
      
      if (response.data.success) {
        setUsers(response.data.data);
      } else {
        setError('Erro ao carregar usuários');
      }
    } catch (err) {
      setError('Erro de conexão com o servidor');
      console.error('Erro:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchUsers(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
  };

  const clearSearch = () => {
    setSearchTerm('');
    fetchUsers();
  };

  return (
    <div className="app">
      {/* Header Estilo PF */}
      <header className="pf-header">
        <div className="pf-header-top">
          <div className="pf-logo">
            <div className="pf-logo-icon">
              <img src={LOGO} width={'100%'}/>
            </div>
            <div className="pf-logo-text">
              <h1>POLÍCIA FEDERAL</h1>
              <p>REPÚBLICA FEDERATIVA DO BRASIL</p>
            </div>
          </div>
          <div className="pf-brasao">
            <div className="brasao">
            </div>
          </div>
        </div>
        <div className="pf-header-bottom">
          <h2>STI/SR/PF/AL - RAMAIS</h2>
        </div>
      </header>

      <main className="app-main">
        {/* Container Principal */}
        <div className="pf-container">
          {/* Barra de Pesquisa */}
          <div className="pf-search-section">
            <div className="pf-search-box">
              <div className="search-icon">🔍</div>
              <input
                type="text"
                placeholder="PESQUISAR POR NOME OU RAMAL..."
                value={searchTerm}
                onChange={handleSearch}
                className="pf-search-input"
              />
              {searchTerm && (
                <button onClick={clearSearch} className="pf-clear-search">
                  ✕
                </button>
              )}
            </div>
            <div className="pf-search-info">
              {loading ? (
                <span className="pf-loading-text">CONSULTANDO BANCO DE DADOS...</span>
              ) : (
                <span className="pf-results">{users.length} REGISTRO(S) ENCONTRADO(S)</span>
              )}
            </div>
          </div>

          {/* Mensagem de Erro */}
          {error && (
            <div className="pf-error-message">
              <div className="error-icon">⚠️</div>
              <span>{error}</span>
              <button onClick={() => fetchUsers(searchTerm)} className="pf-retry-btn">
                TENTAR NOVAMENTE
              </button>
            </div>
          )}

          {/* Lista de Usuários */}
          <div className="pf-users-section">
            {users.length === 0 && !loading ? (
              <div className="pf-no-results">
                <div className="no-results-icon">📋</div>
                <h3>NENHUM REGISTRO ENCONTRADO</h3>
                <p>{searchTerm ? 'Tente ajustar os termos da pesquisa' : 'Não há usuários cadastrados no sistema'}</p>
              </div>
            ) : (
              <div className="pf-users-list">
                {users.map((user, index) => (
                  <div 
                    key={user.extension} 
                    className={`pf-user-card ${index % 2 === 0 ? 'even' : 'odd'}`}
                    onClick={() => setSelectedUser(user)}
                  >
                    <div className="user-badge">
                      <div className="badge-number">{index + 1}</div>
                    </div>
                    <div className="user-main-info">
                      <div className="user-name">{user.name || 'NOME NÃO INFORMADO'}</div>
                      <div className="user-extension">RAMAL: {user.extension}</div>
                    </div>
                    <div className="user-action">
                      <div className="action-arrow">→</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Modal de Detalhes */}
        {selectedUser && (
          <div className="pf-modal-overlay" onClick={() => setSelectedUser(null)}>
            <div className="pf-modal-content" onClick={(e) => e.stopPropagation()}>
              <div className="pf-modal-header">
                <div className="modal-title">
                  <div className="modal-icon">📄</div>
                  <h2>DETALHES DO REGISTRO</h2>
                </div>
                <button 
                  className="pf-modal-close"
                  onClick={() => setSelectedUser(null)}
                >
                  ✕
                </button>
              </div>
              
              <div className="pf-modal-body">
                <div className="detail-section">
                  <div className="detail-item">
                    <div className="detail-label">NOME COMPLETO</div>
                    <div className="detail-value">{selectedUser.name || 'NÃO INFORMADO'}</div>
                  </div>
                  <div className="detail-divider"></div>
                  <div className="detail-item">
                    <div className="detail-label">NÚMERO DO RAMAL</div>
                    <div className="detail-value extension">{selectedUser.extension}</div>
                  </div>
                </div>
              </div>
              
              <div className="pf-modal-footer">
                <div className="modal-watermark">
                  SISTEMA OFICIAL - POLÍCIA FEDERAL
                </div>
                <button 
                  className="pf-close-btn"
                  onClick={() => setSelectedUser(null)}
                >
                  FECHAR
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="pf-loading-overlay">
            <div className="pf-loading-container">
              <div className="pf-loading-spinner"></div>
              <div className="pf-loading-text">PROCESSANDO CONSULTA...</div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="pf-footer">
        <div className="pf-footer-content">
          <div className="footer-left">
            <span>© 2025 POLÍCIA FEDERAL - NTI/SR/PF/AL - TODOS OS DIREITOS RESERVADOS</span>
          </div>
          <div className="footer-right">
            <span>SISTEMA: LISTAGEM TELEFÔNICA - v1.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;