import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

import { createNewGame } from "../functions/newGame.tsx";
import { logout } from "../functions/playerFunctions.tsx";
import { useGameContext } from "../contexts/gameContext.tsx";
import useToast from "../hooks/useToast.tsx";

import Logo from "/r6tracker.png";

import "../styles/home.scss";


const Home = () => {
  const { player, setPlayer, setGame, game } = useGameContext();
  const { onSuccess } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (player.username) {
      onSuccess(`Bienvenu ${player.username}!`);
    }
  }, [player.username, onSuccess]);

  const handleLogoutPlayer = async () => {
    try {
      await logout(setPlayer, navigate);
      localStorage.clear();
    } catch (error) {
      console.log(error);
    }
  };

  const resumeGame = () => {    
    const gameData = game.gameById ? game.gameById : game;
    if (!gameData || !gameData.id) return;

    if (!gameData.mode && !gameData.modeId) {
      navigate("/game-mode-choice");
      return;
    }

    if (!gameData.map && !gameData.mapId) {
      navigate("/maps");
      return;
    }

    const rounds = gameData.rounds || [];
    const lastRound = rounds[rounds.length - 1];
    
    if (rounds.length === 0 || lastRound?.isFinished) {
      navigate("/sideChoice");
    } else {
      !lastRound.operatorId ? navigate("/operator") : navigate("/round");
    }
  };

  return (
    <div className="home">
      <div className="home__container">
        <div className="home__logo-container">
          <img src={Logo} alt="r6 tracker logo" className="home__logo" />
        </div>

        {player.id ? (
          <div className="home__content">
            <nav className="home__menu">
              {/* Modificateur --username pour éviter le text-transform: uppercase */}
              <Link
                to={`/player/${player.id}`}
                className="button-action button-action--username"
              >
                {player.username}
              </Link>

              <Link to={`/stats/${player.id}`} className="button-action">
                Statistiques
              </Link>

              <button
                onClick={() => createNewGame(player, setGame, navigate)}
                className="button-action"
              >
                {player.language === "Fr" ? "Nouvelle partie" : "New game"}
              </button>

              {localStorage.getItem("gameId") && (
                <button onClick={resumeGame} className="button-action">
                  {player.language === "Fr" ? "Reprendre la partie" : "Resume"}
                </button>
              )}

              <button
                className="button-action button-action--logout"
                onClick={handleLogoutPlayer}
              >
                {player.language === "Fr" ? "Déconnexion" : "Logout"}
              </button>
            </nav>
          </div>
        ) : (
          <div className="home__auth">
            <Link to="/signin" className="home__auth-btn">
              Connexion
            </Link>
            <Link to="/signup" className="home__auth-btn">
              Créer un compte
            </Link>
          </div>
        )}

        {player.isLoggedIn && (
          <div className="home__language-selector">
            <button
              className="home__lang-btn"
              onClick={() => setPlayer({ ...player, language: "Fr" })}
            >
              Fr
            </button>
            <button
              className="home__lang-btn"
              onClick={() => setPlayer({ ...player, language: "En" })}
            >
              En
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
