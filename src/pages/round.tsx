import React from "react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

import { useGameContext } from "../contexts/gameContext.tsx";

import StatButton from "../ui/statButton.tsx";
import useToast from "../hooks/useToast.tsx";
import baseURL from "../functions/baseURL.tsx"
import { isApiSuccess, extractData, getErrorMessage } from "../services/apiResponse.ts";
import type { GameData } from "../type/gameData";
import '../styles/round.scss'
import ReturnButton from "../ui/returnButton.tsx";

const Round = () => {
    const { round, setRound, game, setGame, loading } = useGameContext()
    const { onError } = useToast()



    const statValues = [0, 1, 2, 3, 4, 5];
    const statValuesResult = ["Victory", "Defeat", "Draw"];

    const [statsForGame, setStatsForGame] = useState({
        totalKills: 0,
        totalAssists: 0,
        totalPoints: 0,
        totalDeaths: 0,
        totalRounds: 0,
        totalDisconnected: 0,
        playerScore: 0,
        opponentScore: 0
    })

    const navigate = useNavigate()

    const validRound = async () => {
        try {
            if (!round.roundResult) {
                onError("Impossible de valider le round sans un résultat valable")
                return
            }

            // L'identifiant du round vient du contexte restauré ou du storage
            const roundId = round.id || localStorage.getItem("roundId")
            if (!roundId) {
                onError("Aucun round en cours, reprends depuis le choix du camp")
                return
            }

            const gameId = round.gameId || game.id || localStorage.getItem("gameId") || ""
            const roundNumber =
                round.roundNumber ||
                game.roundNumber ||
                Number(localStorage.getItem("roundNumber")) ||
                0

            const payload = {
                ...round,
                id: roundId,
                gameId,
                roundNumber,
            }

            const response = await axios.put(`${baseURL}/round/update/${roundId}`, {
                round: payload,
                isFinished: true
            }, {
                withCredentials: true
            })

            if (isApiSuccess(response.data)) {
                const { gameStatus } = response.data.data;

                if (gameStatus === 'PLAYER_WON' || gameStatus === 'PLAYER_LOST' || gameStatus === 'MATCH_DRAW') {
                    localStorage.removeItem('roundDraft')
                    navigate('/end-game')
                    return
                }

                if (gameStatus === 'IN_PROGRESS' || gameStatus === 'OVERTIME') {
                    const fetchGame = await axios.get(`${baseURL}/game/${gameId}`, {
                        withCredentials: true
                    })

                    let nextRoundNumber = roundNumber + 1

                    if (isApiSuccess(fetchGame.data)) {
                        const gameData = extractData<GameData>(fetchGame.data);
                        if (gameData) {
                            setGame(gameData)
                            // Le numéro du prochain round se base sur le dernier round enregistré
                            const rounds = gameData.rounds || []
                            const lastRound = rounds[rounds.length - 1]
                            if (lastRound?.roundNumber) {
                                nextRoundNumber = lastRound.roundNumber + 1
                            }
                        }
                    }

                    // Round validé : le brouillon local n'est plus nécessaire
                    localStorage.removeItem('roundDraft')
                    localStorage.setItem('roundNumber', String(nextRoundNumber))

                    setRound({
                        ...round,
                        id: '',
                        roundNumber: nextRoundNumber,
                        gameId,
                        sideId: "",
                        sideName: "",
                        winningSideId: null,
                        operatorId: null,
                        kills: 0,
                        death: false,
                        assists: 0,
                        disconnected: false,
                        points: 0,
                        isFinished: false,
                        roundResult: "",
                        result: "",
                    })
                    navigate('/sideChoice')
                }
            }
        } catch (error) {
            onError(`Erreur lors de la validation du round: ${getErrorMessage(error)}`)
        }
    }

    const handlePointChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const inputPoints = e.target.value;
        const numericValue = Number(inputPoints);
        setRound({
            ...round,
            points: isNaN(numericValue) ? 0 : numericValue
        })
    }

    const getAllRoundsInGame = async () => {
        let gameId = game.id;
        if (!gameId) {
            gameId = localStorage.getItem("gameId")
        }
        try {
            const response = await axios.get(`${baseURL}/round/${gameId}`, {
                withCredentials: true
            })

            if (!isApiSuccess(response.data)) {
                throw new Error(response.data.message || "Erreur API");
            }

            const roundsData = extractData<any[]>(response.data);
            
            const initialStats = {
                totalKills: 0,
                totalAssists: 0,
                totalPoints: 0,
                totalDeaths: 0,
                totalRounds: 0,
                totalDisconnected: 0,
                playerScore: 0,
                opponentScore: 0
            };
            type AccProps = {
                totalKills: number; totalAssists: number; totalPoints: number; totalDeaths: number; totalRounds: number; totalDisconnected: number; playerScore: number; opponentScore: number
            }
            type RoundProps = { kills: number; assists: number; points: number; death: boolean; disconnected: number; roundResult: string, isFinished: boolean }

            const aggregatedStats = (roundsData || []).reduce((acc: AccProps, round: RoundProps) => {
                acc.totalKills += round.kills;
                acc.totalAssists += round.assists;
                acc.totalPoints += round.points;
                acc.totalDisconnected += round.disconnected;

                if (round.isFinished === true) {
                    if (round.roundResult === null) {
                        acc.playerScore += 0;
                        acc.opponentScore += 0;
                    }
                    else if (round.roundResult === 'Victory') {
                        acc.playerScore += 1;
                    } else if (round.roundResult === 'Defeat') {
                        acc.opponentScore += 1;
                    } else if (round.roundResult === 'Draw') {
                        acc.playerScore += 1;
                        acc.opponentScore += 1;
                    }
                }
                if (round.death === true) {
                    acc.totalDeaths += 1;
                }
                acc.totalRounds += 1;
                return acc;
            }, initialStats);
            setStatsForGame(aggregatedStats)
        } catch (error) {
            onError(`Erreur lors de la récupération des rounds: ${getErrorMessage(error)}`)
        }
    }

    const fetchDatas = async () => {
        await getAllRoundsInGame()
    }

    useEffect(() => {
       fetchDatas()
    }, [localStorage.getItem("gameId"), round.roundNumber])

    // Sauvegarde un brouillon des stats saisies : si la page est rechargée
    // avant la validation, les valeurs sont restaurées au prochain montage.
    useEffect(() => {
        if (!round?.id) return;
        try {
            localStorage.setItem("roundDraft", JSON.stringify({
                roundId: round.id,
                kills: round.kills,
                assists: round.assists,
                points: round.points,
                death: round.death,
                disconnected: round.disconnected,
                roundResult: round.roundResult ?? null,
            }));
        } catch {
            // Stockage indisponible : on ignore
        }
    }, [round])

    // Tant que la session n'est pas restaurée, le round serait vide : on attend
    if (loading) {
        return (
            <div className="round">
                <div className="round__container">
                    <p>Chargement de la partie en cours...</p>
                </div>
            </div>
        );
    }

    const displayRoundNumber =
        round.roundNumber ||
        Number(localStorage.getItem("roundNumber")) ||
        game.roundNumber ||
        1;

    return (
        <div className="round">
            <ReturnButton />
            <div className="round__container">
                <div className="round__stats">
                    <h1 className="" >Manche {displayRoundNumber}</h1>
                    <div className='round__game-stats'>
                        Score : <span className="">Joueur {game.playerScore ?? 0}</span> - <span className="">Adversaire {game.opponentScore ?? 0}</span>
                    </div>
                </div>
                <div className="round__side">
                    <div className="buttons__list">
                        {statValuesResult.map(roundResult => (
                            <StatButton
                                key={roundResult}
                                title={roundResult}
                                value={roundResult}
                                stat="roundResult"
                                setRound={setRound}
                                round={round}
                                className="button__result"
                            />
                        ))}
                    </div>
                </div>
                <div className="buttons__kills">
                    <h4 className="">Joueurs tués</h4>
                    <div className="buttons__list">
                        {statValues.map(value => (
                            <StatButton
                                key={`kill-${value}`}
                                title={String(value)}
                                value={value}
                                stat="kills"
                                setRound={setRound}
                                round={round}
                                className="round__kills"
                            />
                        ))}
                    </div>
                </div>
                <div className="buttons__assists">
                    <h4 className="">Assistances</h4>
                    <div className="buttons__list">
                        {statValues.map(value => (
                            <StatButton
                                key={`assist-${value}`}
                                title={String(value)}
                                value={value}
                                stat="assists"
                                setRound={setRound}
                                round={round}
                                className="round__assists"
                            />
                        ))}
                    </div>
                </div>
                <div >
                    <h4 className="">Mort ?</h4>
                    <div className="buttons__list">
                        <StatButton title="Oui" className="round__death" value={true} stat="death" setRound={setRound} round={round} />
                        <StatButton title="Non" className="round__death" value={false} stat="death" setRound={setRound} round={round} />
                    </div>
                </div>
                <div >
                    <h4 className="">Déconnexion ?</h4>
                    <div className="buttons__list">
                        <StatButton title="Oui" value={true} className="round__disconnected" stat="disconnected" setRound={setRound} round={round} />
                        <StatButton title="Non" value={false} className="round__disconnected" stat="disconnected" setRound={setRound} round={round} />
                    </div>
                </div>
                <div className="round__points">
                    <h4 >Points totalisés</h4>

                    <input
                        className="round__input-points"
                        id="points-input"

                        type="number"
                        placeholder="Entrez les points"
                        value={round.points !== undefined ? String(round.points) : ''}
                        onChange={handlePointChange}
                    />
                </div>

                {
                    round.roundNumber > 1 &&
                    <div className="">
                        <div className="">Récapitulatif de la partie :</div>
                        <div>Rounds joués : {Number(statsForGame?.totalRounds) - 1}</div>
                        <div>Kills : {statsForGame?.totalKills}</div>
                        <div>Assists : {statsForGame?.totalAssists}</div>
                        <div>Points : {statsForGame?.totalPoints}</div>
                        <div>Mort : {statsForGame?.totalDeaths}</div>
                        <div>Déconnexion : {statsForGame?.totalDisconnected}</div>
                    </div>
                }

                <div className="">
                    <button
                        className="button__valid-round"
                        onClick={() => validRound()}
                    >
                        {game.overtime ? "Prolongations" : "Round suivant "}
                    </button>
                </div>
            </div>
        </div>

    )

}


export default Round
