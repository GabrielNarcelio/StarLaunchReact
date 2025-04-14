import { useEffect, useState } from "react";
import "./SpaceXLaunches.css";

// Componente principal que exibe os lançamentos da SpaceX
function SpaceXLaunches() {
  // Estados para gerenciar os dados e filtros
  const [launches, setLaunches] = useState([]); // Armazena todos os lançamentos
  const [filteredLaunches, setFilteredLaunches] = useState([]); // Armazena lançamentos filtrados
  const [year, setYear] = useState(""); // Ano selecionado para filtro
  const [search, setSearch] = useState(""); // Termo de busca
  const [suggestions, setSuggestions] = useState([]); // Sugestões de busca
  const [errorMessage, setErrorMessage] = useState(""); // Mensagens de erro

  // Efeito que busca os dados da API quando o componente é montado
  useEffect(() => {
    fetch("https://api.spacexdata.com/v4/launches")
      .then((res) => res.json())
      .then((data) => {
        setLaunches(data);
        setFilteredLaunches(data);
      })
      .catch((error) => console.error("Erro ao buscar dados:", error));
  }, []);

  // Função para filtrar lançamentos por ano
  const handleFilterByYear = (selectedYear) => {
    setYear(selectedYear);
    setSearch(""); // Limpa a busca por texto
    setSuggestions([]); // Limpa as sugestões

    try {
      if (selectedYear === "") {
        setFilteredLaunches(launches); // Mostra todos os lançamentos se nenhum ano for selecionado
        setErrorMessage("");
      } else {
        // Filtra lançamentos pelo ano selecionado
        const filtered = launches.filter((launch) =>
          launch.date_utc.startsWith(selectedYear)
        );

        if (filtered.length === 0) {
          throw new Error("Nenhum lançamento encontrado.");
        }

        setFilteredLaunches(filtered);
        setErrorMessage("");
      }
    } catch (error) {
      setFilteredLaunches([]);
      setErrorMessage(error.message);
    }
  };

  // Função para buscar lançamentos por nome
  const handleSearch = (event) => {
    const searchTerm = event.target.value.toLowerCase();
    setSearch(searchTerm);
    setYear(""); // Limpa o filtro por ano

    try {
      if (searchTerm === "") {
        setFilteredLaunches(launches); // Mostra todos os lançamentos se a busca estiver vazia
        setSuggestions([]);
        setErrorMessage("");
      } else {
        // Filtra lançamentos pelo termo de busca
        const filtered = launches.filter((launch) =>
          launch.name.toLowerCase().includes(searchTerm)
        );

        setSuggestions(filtered.slice(0, 5)); // Mostra até 5 sugestões

        if (filtered.length === 0) {
          throw new Error("Nenhum lançamento encontrado.");
        }

        setFilteredLaunches(filtered);
        setErrorMessage("");
      }
    } catch (error) {
      setFilteredLaunches([]);
      setErrorMessage(error.message);
    }
  };

  // Função para selecionar uma sugestão da lista
  const handleSelectSuggestion = (launchName) => {
    setSearch(launchName);
    setSuggestions([]);

    const selectedLaunch = launches.filter((launch) =>
      launch.name.toLowerCase().includes(launchName.toLowerCase())
    );
    setFilteredLaunches(selectedLaunch);
    setErrorMessage("");
  };

  // Renderização do componente
  return (
    <div>
      <h1>🚀StarLaunch React </h1>

      {/* Seção de filtros */}
      <div className="filter-section">
        {/* Campo de busca por nome */}
        <div className="search-container">
          <label>Buscar por Nome: </label>
          <input
            type="text"
            value={search}
            onChange={handleSearch}
            placeholder="Digite o nome do lançamento..."
          />
          
          {/* Lista de sugestões */}
          {suggestions.length > 0 && (
            <ul className="suggestions-list">
              {suggestions.map((launch) => (
                <li
                  key={launch.id}
                  onClick={() => handleSelectSuggestion(launch.name)}
                  className="suggestion-item"
                >
                  {launch.name}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Filtro por ano */}
        <div className="year-filter">
          <label>Filtrar por Ano: </label>
          <select 
            value={year} 
            onChange={(e) => handleFilterByYear(e.target.value)}
          >
            <option value="">Todos</option>
            <option value="2024">2024</option>
            <option value="2023">2023</option>
            <option value="2022">2022</option>
            <option value="2021">2021</option>
          </select>
        </div>
      </div>

      {/* Mensagem de erro */}
      {errorMessage && <p className="error-message">{errorMessage}</p>}

      {/* Lista de lançamentos */}
      <ul className="launch-list">
        {filteredLaunches.map((launch) => (
          <li key={launch.id} className="launch-item">
            <h2>{launch.name}</h2>
            <p className="launch-date">
              <strong>Data:</strong> {new Date(launch.date_utc).toLocaleDateString()}
            </p>
            {/* Detalhes do lançamento (se disponíveis) */}
            {launch.details && (
              <p className="launch-details">{launch.details}</p>
            )}

            {/* Galeria de imagens */}
            <div className="image-gallery">
              {/* Logo da missão */}
              {launch.links.patch.small && (
                <img
                  src={launch.links.patch.small}
                  alt={`Logo da missão ${launch.name}`}
                  className="mission-patch"
                />
              )}

              {/* Seção de fotos do lançamento */}
              {launch.links.flickr.original.length > 0 && (
                <div className="photo-section">
                  <h3>Fotos do Lançamento</h3>
                  <div className="photo-grid">
                    {launch.links.flickr.original.map((photo, index) => (
                      <a
                        key={index}
                        href={photo}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <img
                          src={photo}
                          alt={`Foto ${index + 1} do lançamento ${launch.name}`}
                          className="launch-photo"
                          loading="lazy"
                        />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Links para mídia */}
            <div className="media-links">
              {launch.links.webcast && (
                <a
                  href={launch.links.webcast}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="video-link"
                >
                  ▶ Assistir Vídeo do Lançamento
                </a>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default SpaceXLaunches;