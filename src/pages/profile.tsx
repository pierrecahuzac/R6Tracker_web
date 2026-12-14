import { useState, type FormEvent, useEffect } from "react";
import { useGameContext } from "../contexts/gameContext.tsx";
import axios from "axios";
import baseURL from "../functions/baseURL.tsx";
import { isApiSuccess, extractData, getErrorMessage } from "../services/apiResponse.ts";
import { useWindowSize } from "../hooks/useWindowsSize.ts";
import useToast from "../hooks/useToast.tsx";
import ReturnButton from "../ui/returnButton.tsx";

// Types
interface OperatorData {
    name: string;
    icon: string;
}

interface SideData {
    name: string;
}

interface RoundData {
    id: string;
    roundNumber: number;
    death: boolean;
    disconnected: boolean;
    kills: number;
    assists: number;
    points: number;
    roundResult: 'WIN' | 'LOSS' | string;
    operator: OperatorData | null;
    side: SideData;
}

interface GameData {
    id: string;
    mode: { name: string };
    map: { nameFr: string, name: string, url: string };
    overtime: boolean;
    playerScore: number;
    opponentScore: number;
    createdAt: string;
    rounds: RoundData[];
}

import '../styles/profile.scss';

const Profile = () => {
    const { player } = useGameContext();
    const { onError, onSuccess } = useToast();
    const { width } = useWindowSize();

    // ============== INFOS PROFIL ==============
    const [changePassword, setChangePassword] = useState(false);
    const [password, setPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [newPasswordConfirmation, setNewPasswordConfirmation] = useState("");

    // ============== STATISTIQUES ==============
    const [allUserGames, setAllUserGames] = useState<GameData[]>([]);
    const [isLoadingGames, setIsLoadingGames] = useState(true);
    const [activeTab, setActiveTab] = useState<'profile' | 'stats'>('profile');

    // Récupérer les parties du joueur
    const getAllPlayerGames = async () => {
        if (!player.id) return;
        setIsLoadingGames(true);
        try {
            const response = await axios.get(`${baseURL}/game/findGamesByPlayerId`, {
                withCredentials: true,
                headers: { 'Content-Type': 'application/json' }
            });
            
            if (isApiSuccess(response.data)) {
                const games = extractData<GameData[]>(response.data) || [];
                setAllUserGames(games);
            }
        } catch (error) {
            console.error("Erreur lors du chargement des parties:", getErrorMessage(error));
            onError("Erreur lors du chargement des parties");
        } finally {
            setIsLoadingGames(false);
        }
    };

    useEffect(() => {
        if (player.id) {
            getAllPlayerGames();
        }
    }, [player.id]);

    // Gérer le changement de mot de passe
    const submitNewPassword = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (newPassword !== newPasswordConfirmation) {
            onError("Les nouveaux mots de passe ne correspondent pas.");
            return;
        }
        // TODO: Appel API pour changer le mot de passe
        setPassword("");
        setNewPassword("");
        setNewPasswordConfirmation("");
        setChangePassword(false);
        onSuccess("Mot de passe changé avec succès");
    };

    if (!width) {
        return <div className="profile"><p>Chargement...</p></div>;
    }

    return (
        <div className="profile">
            <ReturnButton />
            
            {/* NAVIGATION ONGLETS */}
            <div className="profile__tabs">
                <button 
                    className={`profile__tab ${activeTab === 'profile' ? 'profile__tab--active' : ''}`}
                    onClick={() => setActiveTab('profile')}
                >
                    Mon Profil
                </button>
                <button 
                    className={`profile__tab ${activeTab === 'stats' ? 'profile__tab--active' : ''}`}
                    onClick={() => setActiveTab('stats')}
                >
                    Mes Statistiques
                </button>
            </div>

            {/* ============== SECTION PROFIL ============== */}
            {activeTab === 'profile' && (
                <section className="profile__section profile__section--info">
                    <h1>Mon Profil</h1>
                    
                    <div className="profile__info-container">
                        <div className="profile__info-item">
                            <label className="profile__label">Identifiant</label>
                            <span className="profile__value">#{player.id}</span>
                        </div>
                        
                        <div className="profile__info-item">
                            <label className="profile__label">Pseudo</label>
                            <span className="profile__value">{player.username}</span>
                        </div>
                        
                        <div className="profile__info-item">
                            <label className="profile__label">Email</label>
                            <span className="profile__value">{player.email}</span>
                        </div>
                    </div>

                    <button 
                        className="profile__button profile__button--change-password"
                        onClick={() => setChangePassword(!changePassword)}
                    >
                        {changePassword ? "Annuler" : "Changer de mot de passe"}
                    </button>
                    
                    {changePassword && (
                        <form 
                            className="profile__form profile__form--change-password"
                            onSubmit={submitNewPassword}
                        >
                            <h3>Changement de mot de passe</h3>
                            
                            <input 
                                className="profile__input"
                                type="password" 
                                value={password} 
                                name="password" 
                                placeholder="Mot de passe actuel" 
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                            
                            <input 
                                className="profile__input"
                                type="password" 
                                name="newPassword" 
                                value={newPassword} 
                                placeholder="Nouveau mot de passe" 
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                            />
                            
                            <input 
                                className="profile__input"
                                type="password" 
                                name="newPasswordConfirmation" 
                                value={newPasswordConfirmation} 
                                placeholder="Confirmation du nouveau mot de passe" 
                                onChange={(e) => setNewPasswordConfirmation(e.target.value)}
                                required
                            />
                            
                            <button 
                                className="profile__button profile__button--submit"
                                type="submit"
                            >
                                Valider
                            </button>
                        </form>
                    )}
                </section>
            )}

            {/* ============== SECTION STATISTIQUES ============== */}
            {activeTab === 'stats' && (
                <section className="profile__section profile__section--stats">
                    <h1>Mes Statistiques</h1>

                    {isLoadingGames ? (
                        <div className="profile__loading">
                            <p>Chargement des statistiques...</p>
                        </div>
                    ) : allUserGames && allUserGames.length === 0 ? (
                        <div className="profile__empty">
                            <p>Aucune partie trouvée pour le moment. Jouez pour voir vos statistiques ici !</p>
                        </div>
                    ) : (
                        <div className="profile__games-list">
                            {allUserGames.map((game) => (
                                <div key={game?.id} className="profile__game-card">
                                    {/* En-tête de la partie */}
                                    <div className="profile__game-header">
                                        <div className="profile__game-mode">
                                            <span className="profile__game-label">Mode:</span>
                                            <span className="profile__game-value">{game?.mode?.name}</span>
                                        </div>
                                        <div className="profile__game-date">
                                            <span className="profile__game-label">Date:</span>
                                            <span className="profile__game-value">
                                                {new Date(game?.createdAt).toLocaleString("fr-FR", {
                                                    year: "numeric",
                                                    month: "long",
                                                    day: "numeric",
                                                    hour: "2-digit",
                                                    minute: "2-digit"
                                                })}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Score de la partie */}
                                    <div className="profile__game-score">
                                        <div className="profile__score-you">
                                            <span className="profile__score-label">Vous</span>
                                            <span className="profile__score-number">{game?.playerScore}</span>
                                        </div>
                                        <div className="profile__score-vs">VS</div>
                                        <div className="profile__score-opponent">
                                            <span className="profile__score-label">Adversaire</span>
                                            <span className="profile__score-number">{game?.opponentScore}</span>
                                        </div>
                                    </div>

                                    {/* Détails des rounds */}
                                    {game?.rounds && game.rounds.length > 0 && (
                                        <div className="profile__game-details">
                                            <h4>Détails des {game.rounds.length} rounds</h4>
                                            <div className="profile__rounds-summary">
                                                <div className="profile__stat">
                                                    <span className="profile__stat-label">Kills</span>
                                                    <span className="profile__stat-value">
                                                        {game.rounds.reduce((sum, r) => sum + r.kills, 0)}
                                                    </span>
                                                </div>
                                                <div className="profile__stat">
                                                    <span className="profile__stat-label">Assists</span>
                                                    <span className="profile__stat-value">
                                                        {game.rounds.reduce((sum, r) => sum + r.assists, 0)}
                                                    </span>
                                                </div>
                                                <div className="profile__stat">
                                                    <span className="profile__stat-label">Morts</span>
                                                    <span className="profile__stat-value">
                                                        {game.rounds.filter(r => r.death).length}
                                                    </span>
                                                </div>
                                                <div className="profile__stat">
                                                    <span className="profile__stat-label">Points</span>
                                                    <span className="profile__stat-value">
                                                        {game.rounds.reduce((sum, r) => sum + r.points, 0)}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            )}
        </div>
    );
};

export default Profile;
