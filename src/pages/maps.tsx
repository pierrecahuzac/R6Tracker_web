import axios from "axios";
import { useGameContext } from "../contexts/gameContext.tsx";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import baseURL from "../functions/baseURL.tsx";
import { isApiSuccess, extractData, getErrorMessage } from "../services/apiResponse.ts";
import "../styles/maps.scss";

interface MapData {
    name: string;
    nameFr: string;
    id: string;
    url?: string;
}

const Maps = () => {
    const { game, setGame, player, setPlayer } = useGameContext();
    const navigate = useNavigate();
    const [isUpdating, setIsUpdating] = useState(false);
    const [updateError, setUpdateError] = useState<string | null>(null);

    const fetchMaps = async (): Promise<MapData[]> => {
        const response = await axios.get(`${baseURL}/map/getAll`, {
            withCredentials: true
        });
        if (isApiSuccess(response.data)) {
          const data = extractData<MapData[]>(response.data);
          return data || [];
        }
        throw new Error(response.data.message || "Erreur API");
    };

    const {
        data: mapsData,
        isLoading,
        error
    } = useQuery<MapData[]>({
        queryKey: ['maps'],
        queryFn: fetchMaps
    });

    const [shouldAnimate, setShouldAnimate] = useState(false);

    useEffect(() => {
        if (mapsData && mapsData.length > 0) {
            setShouldAnimate(false);
            requestAnimationFrame(() => {
                setShouldAnimate(true);
            });
        }
    }, [mapsData]);

 
    const updateGame = async (mapChosen: string) => {
        let gameId = game.id || localStorage.getItem("gameId");
        
        const response = await axios.put(
            `${baseURL}/game/update/${gameId}`,
            {
                data: {
                    map: mapChosen, // Le contrôleur cherche req.body.data.map
                }
            },
            { withCredentials: true }
        );
        
        if (isApiSuccess(response.data)) {
          return extractData(response.data);
        }
        throw new Error(response.data.message || "Erreur API");
    };

    const handleChooseMap = async (mapName: string, _id: string) => {
        setIsUpdating(true);
        setUpdateError(null);

        try {
            await updateGame(mapName);
            
            // Mise à jour du contexte
            setGame({
                ...game,
                map: mapName // On met à jour le nom de la map dans le contexte
            });
            
            // On s'assure que le gameId est bien en localstorage pour la suite
            if (game.id) localStorage.setItem("gameId", game.id);

            navigate("/sideChoice"); 
        } catch (error) {
            console.error("Erreur lors de la mise à jour de la partie:", error);
            setUpdateError(getErrorMessage(error));
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div style={{ padding: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>Sélectionnez une carte</h2>
                {player.isLoggedIn && (
                    <div className="home__language-choice">
                        <button
                            className="home__language-fr"
                            onClick={() => setPlayer({ ...player, language: "Fr" })}
                        >
                            Fr
                        </button>
                        <button
                            className="home__language-en"
                            onClick={() => setPlayer({ ...player, language: "En" })}
                        >
                            En
                        </button>
                    </div>
                )}
            </div>

            {isLoading && <div>Chargement des cartes...</div>}
            {error && <p>Erreur de chargement des cartes.</p>}
            {updateError && (
                <div style={{
                    padding: '1rem',
                    backgroundColor: '#fee',
                    border: '1px solid #fcc',
                    borderRadius: '4px',
                    marginBottom: '1rem',
                    color: '#c00'
                }}>
                    {updateError}
                </div>
            )}

            <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                gap: '1rem',
                opacity: isUpdating ? 0.5 : 1,
                pointerEvents: isUpdating ? 'none' : 'auto'
            }}>
                {mapsData && mapsData.map((map, index) => (
                    <div
                        className="button__map"
                        key={map.id}
                        onClick={() => handleChooseMap(map.name, map.id)}
                        style={{
                            width: "100%",
                            height: "120px",
                            position: "relative",
                            overflow: "hidden",
                            padding: 0,
                            border: '3px solid transparent',
                            cursor: isUpdating ? 'not-allowed' : 'pointer',
                            transition: 'border-color 0.2s',
                            ...(shouldAnimate && {
                                animation: `fadeInUp 0.6s ease-out ${index * 0.1}s both`,
                            }),
                        }}
                        onMouseOver={(e) => !isUpdating && (e.currentTarget.style.borderColor = '#ca0b0b')}
                        onMouseOut={(e) => (e.currentTarget.style.borderColor = 'transparent')}
                    >
                        {map.url && (
                            <img
                                src={map.url}
                                alt={`Image de la carte ${player.language === "Fr" ? map.nameFr : map.name}`}
                                style={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: 'cover',
                                }}
                            />
                        )}
                        <div style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            right: 0,
                            bottom: 0,
                            backgroundColor: 'rgba(0,0,0,0.5)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}>
                            <span style={{
                                color: 'white',
                                fontSize: '18px',
                                fontWeight: 'bold',
                            }}>
                                {player.language === "Fr" ? map.nameFr : map.name}
                            </span>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default Maps;
