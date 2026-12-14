export interface GameData {
    id: string;
    createdAt: string;
    date: string;
    map: GameMap | null; 
    platformId: string | null;
    playerId: string;
    accountId: string;
    playerScore: number;
    opponentScore: number;
    resultId: string | null;
    overtime: boolean;
    updatedAt: string | null;
    gameMode: GameMode | null;
    rounds: RoundData[];
    // Champs présents côté API (GET /game/:id) mais absents de l'ancien type
    mode?: GameMode | null;
    modeId?: string | null;
    mapId?: string | null;
    roundNumber?: number;
    isFinished?: boolean;
    status?: string | null;
}
