import axios from "axios";
import { useQuery } from "@tanstack/react-query";
import { useGameContext } from "../contexts/gameContext.tsx";
import { useNavigate } from "react-router-dom";
import baseURL from "../functions/baseURL.tsx";
import { isApiSuccess, extractData } from "../services/apiResponse.ts";
import "../styles/new-game.scss";

const GameModeChoice = () => {
  document.title = "Nouvelle partie";

  const { game, setGame } = useGameContext();
  const navigate = useNavigate();

  // Fetch des modes de jeu
  const fetchGameModes = async (): Promise<{ id: string; name: string }[]> => {
    const response = await axios.get(`${baseURL}/gameMode/getAll`, {
      withCredentials: true,
    });
    if (isApiSuccess(response.data)) {
      const data = extractData<{ id: string; name: string }[]>(response.data);
      return data || [];
    }
    throw new Error(response.data.message || "Erreur API");
  };

  const query = useQuery<{ id: string; name: string }[]>({
    queryKey: ["gameModes"],
    queryFn: fetchGameModes,
  });

  const onChooseGameMode = async (gameMode: { id: string; name: string }) => {
    const gameId = game.id || localStorage.getItem("gameId");
  
    try {
      await axios.put(`${baseURL}/game/update/${gameId}`, {
        data: {
          gameMode: gameMode.name, // Le contrôleur utilise 'gameMode' pour connect: { name: ... }
        }
      }, { withCredentials: true });
  
      // Mise à jour locale du contexte
      setGame({ 
        ...game, 
        mode: gameMode // On injecte l'objet pour que la Home le voit
      });
  
      navigate("/maps");
    } catch (error) {
      console.error("Erreur lors de la mise à jour du mode de jeu :", error);
    }
  };

  if (query.isLoading) {
    return <div>Chargement des modes de jeu...</div>;
  }

  if (query.error) {
    return <div>Erreur lors du chargement des modes de jeu.</div>;
  }

  return (
    <div style={{ padding: '1rem' }}>
      <h1>Sélectionne un mode de jeu</h1>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem'
      }}>
        {query.data && query.data.map((mode) => (
          <button
            key={mode.id}
            onClick={() => onChooseGameMode(mode)}
            style={{
              padding: '1rem',
              border: '2px solid #ccc',
              borderRadius: '4px',
              cursor: 'pointer',
              transition: 'border-color 0.2s',
            }}
            onMouseOver={(e) => (e.currentTarget.style.borderColor = '#ca0b0b')}
            onMouseOut={(e) => (e.currentTarget.style.borderColor = '#ccc')}
          >
            {mode.name}
          </button>
        ))}
      </div>
    </div>
  );
};

export default GameModeChoice;