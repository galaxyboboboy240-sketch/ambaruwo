import {
  ArrowRight,
  Check,
  ChevronDown,
  Eye,
  Globe,
  HelpCircle,
  MessageSquare,
  Music,
  RefreshCw,
  Send,
  SkipForward,
  User,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { LobbyModal } from './components/LobbyModal';
import { ActionButtons, AnalogStick } from './components/TouchPad';
import { PepeloGameEngine } from './game/GameEngine';
import { LEVELS } from './game/levels';
import {
  MUSIC_TRACKS,
  getDefaultTrackForLevel,
  music,
} from './game/music';
import { sound } from './game/sound';
import type { ControlMode, HudSnapshot, PlayerId } from './game/types';
import type {
  RoomChatMessage,
  RoomSnapshot,
  RoomSummary,
} from './multiplayer/protocol';
import {
  MultiplayerClient,
  type ConnectionState,
  type TransportKind,
} from './multiplayer/socket';

function getOrCreateResumeToken(): string {
  try {
    const existing = sessionStorage.getItem('pepelo_resume_token');
    if (existing && existing.length >= 8) return existing;
    const token =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID().replace(/-/g, '')
        : `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
    sessionStorage.setItem('pepelo_resume_token', token);
    return token;
  } catch {
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
  }
}

function readInviteRoomCode(): string | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('room');
    if (!raw) return null;
    const cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
    return cleaned.length >= 4 ? cleaned : null;
  } catch {
    return null;
  }
}

function formatTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function App() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<PepeloGameEngine | null>(null);
  const socketRef = useRef<MultiplayerClient | null>(null);
  const clientIdRef = useRef<string>('');
  const prevPhaseRef = useRef<string | null>(null);
  const activeRoomCodeRef = useRef<string | null>(null);
  const resumeTokenRef = useRef<string>(getOrCreateResumeToken());
  const pendingInviteCodeRef = useRef<string | null>(readInviteRoomCode());

  const [mode, setMode] = useState<ControlMode>('solo');
  const [muted, setMuted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [showMusicMenu, setShowMusicMenu] = useState(false);
  const [showLevelModal, setShowLevelModal] = useState(false);
  const [showLobbyModal, setShowLobbyModal] = useState(
    () => pendingInviteCodeRef.current !== null,
  );
  const [showInGameChat, setShowInGameChat] = useState(false);

  const [musicEnabled, setMusicEnabled] = useState(() => {
    try {
      const saved = localStorage.getItem('pepelo_music_enabled');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [musicAuto, setMusicAuto] = useState(() => {
    try {
      const saved = localStorage.getItem('pepelo_music_auto');
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [musicTrack, setMusicTrack] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('pepelo_music_track'));
      return Number.isInteger(saved) && saved >= 0 && saved < MUSIC_TRACKS.length
        ? saved
        : 0;
    } catch {
      return 0;
    }
  });
  const [musicVolume, setMusicVolume] = useState(() => {
    try {
      const saved = Number(localStorage.getItem('pepelo_music_volume'));
      return Number.isFinite(saved) && saved >= 0 && saved <= 1 ? saved : 0.42;
    } catch {
      return 0.42;
    }
  });
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1024,
    h: typeof window !== 'undefined' ? window.innerHeight : 768,
  }));

  // Multiplayer state
  const [wsConnected, setWsConnected] = useState(false);
  const [wsState, setWsState] = useState<ConnectionState>('connecting');
  const [wsTransport, setWsTransport] = useState<TransportKind>('ws');
  const [clientId, setClientId] = useState('');
  const [playerName, setPlayerName] = useState(() => {
    try {
      return localStorage.getItem('pepelo_player_name') || 'Pemain';
    } catch {
      return 'Pemain';
    }
  });
  const playerNameRef = useRef(playerName);
  playerNameRef.current = playerName;
  const [lobbyRooms, setLobbyRooms] = useState<RoomSummary[]>([]);
  const [currentRoom, setCurrentRoom] = useState<RoomSnapshot | null>(null);
  const [chatMessages, setChatMessages] = useState<RoomChatMessage[]>([]);
  const [lobbyError, setLobbyError] = useState<string | null>(null);
  const [inGameChatInput, setInGameChatInput] = useState('');

  const [completedLevels, setCompletedLevels] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem('pepelo_mini_cleared');
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  const [hud, setHud] = useState<HudSnapshot>({
    levelIndex: 0,
    totalLevels: LEVELS.length,
    levelTitle: LEVELS[0].title,
    levelSubtitle: LEVELS[0].subtitle,
    levelHint: LEVELS[0].hint,
    activePlayer: 1,
    cameraPov: 'follow',
    p1OnPortal: false,
    p2OnPortal: false,
    switchesActive: 0,
    switchesTotal: LEVELS[0].switches.length,
    elapsedSeconds: 0,
    isLevelComplete: false,
    isAllComplete: false,
  });

  // Mount 3D Game Engine
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const engine = new PepeloGameEngine(container, (snapshot) => {
      setHud(snapshot);
      if (snapshot.isLevelComplete) {
        setCompletedLevels((prev) => {
          if (prev.includes(snapshot.levelIndex)) return prev;
          const next = [...prev, snapshot.levelIndex];
          try {
            localStorage.setItem('pepelo_mini_cleared', JSON.stringify(next));
          } catch {
            // ignore storage errors
          }
          return next;
        });
      }
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
      engineRef.current = null;
    };
  }, []);

  // Track mobile viewport dimensions, initialize music, and autoplay immediately
  useEffect(() => {
    music.setVolume(musicVolume);
    music.setEnabled(musicEnabled);
    music.setAutoTrack(musicAuto, hud.levelIndex);
    if (!musicAuto) {
      music.setTrack(musicTrack);
    }

    const updateViewport = () => {
      setViewport({ w: window.innerWidth, h: window.innerHeight });
    };
    const handleVisibility = () => {
      music.pauseForVisibility(document.hidden);
      if (!document.hidden && !sound.isRunning()) {
        sound.unlock();
      }
    };

    const gestureEvents: Array<keyof WindowEventMap> = [
      'pointerdown',
      'touchstart',
      'mousedown',
      'keydown',
      'click',
      'wheel',
    ];
    const cleanupGestureListeners = () => {
      for (const evt of gestureEvents) {
        window.removeEventListener(evt, tryAutoUnlock);
      }
    };
    const tryAutoUnlock = () => {
      if (sound.unlock()) {
        cleanupGestureListeners();
      }
    };

    // Try starting audio immediately on mount without waiting for a click
    sound.unlock();
    const retryTimer = window.setTimeout(tryAutoUnlock, 250);

    for (const evt of gestureEvents) {
      window.addEventListener(evt, tryAutoUnlock, { passive: true });
    }
    window.addEventListener('focus', tryAutoUnlock);
    window.addEventListener('resize', updateViewport);
    window.addEventListener('orientationchange', updateViewport);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      clearTimeout(retryTimer);
      cleanupGestureListeners();
      window.removeEventListener('focus', tryAutoUnlock);
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('orientationchange', updateViewport);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync background music theme with current level when auto mode is active
  useEffect(() => {
    if (musicAuto) {
      music.syncLevel(hud.levelIndex);
      setMusicTrack(getDefaultTrackForLevel(hud.levelIndex));
    }
  }, [hud.levelIndex, musicAuto]);

  // Mount Multiplayer WebSocket Client
  useEffect(() => {
    const client = new MultiplayerClient();
    socketRef.current = client;

    const applyRoomSnapshot = (rm: RoomSnapshot, myId: string) => {
      activeRoomCodeRef.current = rm.code;
      setCurrentRoom(rm);
      setChatMessages(rm.chat);
      setLobbyError(null);

      const me = rm.members.find((m) => m.clientId === myId);
      const mySlot: PlayerId = me?.slot ?? 1;

      if (rm.phase === 'playing') {
        setMode('online');
        setShowLobbyModal(false);
        setShowLevelModal(false);
        engineRef.current?.setOnlineConfig(mySlot, {
          onSendPlayerState: (state) => {
            client.send({ type: 'game:player_state', state });
          },
          onSendCrateState: (crate) => {
            client.send({ type: 'game:crate_state', crate });
          },
          onSendLatchSwitch: (switchId) => {
            client.send({ type: 'game:latch_switch', switchId });
          },
          onRequestRestart: () => {
            client.send({ type: 'room:restart' });
          },
        });
        engineRef.current?.applyOnlineRoomSnapshot(rm);
      } else if (
        rm.phase === 'waiting' &&
        prevPhaseRef.current &&
        prevPhaseRef.current !== 'waiting'
      ) {
        setShowLobbyModal(true);
        setShowInGameChat(false);
      }
      prevPhaseRef.current = rm.phase;
    };

    const unsubStatus = client.onStatus((connected, connState, transport) => {
      setWsConnected(connected);
      setWsState(connState);
      setWsTransport(transport);
      if (connected) {
        client.send({
          type: 'lobby:subscribe',
          name: playerNameRef.current,
        });
      }
    });

    const unsubLatency = client.onLatency((oneWayMs) => {
      engineRef.current?.setRemoteLatencyMs(oneWayMs);
    });

    const unsubMsg = client.onMessage((msg) => {
      switch (msg.type) {
        case 'welcome': {
          const hadPrevRoom = activeRoomCodeRef.current;
          const hadPrevSession =
            clientIdRef.current !== '' && clientIdRef.current !== msg.clientId;
          clientIdRef.current = msg.clientId;
          setClientId(msg.clientId);

          if (hadPrevSession && hadPrevRoom && client.transport === 'ws') {
            client.send({
              type: 'room:resume',
              code: hadPrevRoom,
              resumeToken: resumeTokenRef.current,
              name: playerNameRef.current,
            });
          } else if (pendingInviteCodeRef.current) {
            const inviteCode = pendingInviteCodeRef.current;
            pendingInviteCodeRef.current = null;
            client.send({
              type: 'room:join',
              name: playerNameRef.current,
              code: inviteCode,
              resumeToken: resumeTokenRef.current,
            });
            try {
              const url = new URL(window.location.href);
              url.searchParams.delete('room');
              window.history.replaceState({}, '', url.toString());
            } catch {
              // ignore history errors
            }
          }
          break;
        }

        case 'room:resumed': {
          clientIdRef.current = msg.clientId;
          setClientId(msg.clientId);
          applyRoomSnapshot(msg.room, msg.clientId);
          break;
        }

        case 'room:resume_failed': {
          activeRoomCodeRef.current = null;
          setCurrentRoom(null);
          prevPhaseRef.current = null;
          setShowInGameChat(false);
          setLobbyError('Sesi room berakhir saat terputus. Silakan gabung lagi.');
          setMode((prev) => {
            if (prev === 'online') {
              engineRef.current?.setMode('solo');
              setShowLobbyModal(true);
              return 'solo';
            }
            return prev;
          });
          break;
        }

        case 'lobby:rooms':
          setLobbyRooms(msg.rooms);
          break;

        case 'room:error':
          setLobbyError(msg.message);
          break;

        case 'room:state': {
          applyRoomSnapshot(msg.room, clientIdRef.current);
          break;
        }

        case 'room:chat':
          setChatMessages((prev) => {
            if (prev.some((m) => m.id === msg.message.id)) return prev;
            return [...prev.slice(-39), msg.message];
          });
          break;

        case 'game:player_state':
          engineRef.current?.applyRemotePlayerState(msg.slot, msg.state);
          break;

        case 'game:crate_state':
          engineRef.current?.applyRemoteCrateState(msg.crate);
          break;

        case 'game:latch_switch':
          engineRef.current?.applyRemoteLatchSwitch(msg.switchId);
          break;

        case 'game:level_clear':
          engineRef.current?.applyRemoteLevelClear(msg.elapsedSeconds);
          break;
      }
    });

    client.connect();

    return () => {
      unsubStatus();
      unsubLatency();
      unsubMsg();
      client.disconnect();
      socketRef.current = null;
    };
  }, []);

  // Pause simulation controls when a modal is open
  useEffect(() => {
    engineRef.current?.setPaused(showLobbyModal || showLevelModal);
  }, [showLobbyModal, showLevelModal]);

  const handleModeChange = (nextMode: ControlMode) => {
    if (nextMode === 'online') {
      setShowLobbyModal(true);
      socketRef.current?.send({ type: 'lobby:subscribe', name: playerName });
      return;
    }
    if (currentRoom) {
      socketRef.current?.send({ type: 'room:leave' });
      activeRoomCodeRef.current = null;
      setCurrentRoom(null);
      prevPhaseRef.current = null;
      setShowInGameChat(false);
    }
    setMode(nextMode);
    engineRef.current?.setMode(nextMode);
  };

  const handleLeaveOnlineRoom = () => {
    socketRef.current?.send({ type: 'room:leave' });
    activeRoomCodeRef.current = null;
    setCurrentRoom(null);
    prevPhaseRef.current = null;
    setShowInGameChat(false);
    setMode('solo');
    engineRef.current?.setMode('solo');
    engineRef.current?.loadLevel(0);
  };

  const handleChangeName = (name: string) => {
    setPlayerName(name);
    try {
      localStorage.setItem('pepelo_player_name', name);
    } catch {
      // ignore
    }
    socketRef.current?.send({ type: 'lobby:set_name', name });
  };

  const handleToggleMute = () => {
    const next = !muted;
    sound.muted = next;
    setMuted(next);
  };

  const handleToggleMusicEnabled = () => {
    sound.unlock();
    const next = !musicEnabled;
    setMusicEnabled(next);
    music.setEnabled(next);
    try {
      localStorage.setItem('pepelo_music_enabled', String(next));
    } catch {
      // ignore
    }
  };

  const handleSelectMusicTrack = (index: number) => {
    sound.unlock();
    setMusicAuto(false);
    setMusicTrack(index);
    music.setAutoTrack(false);
    music.setTrack(index);
    if (!musicEnabled) {
      setMusicEnabled(true);
      music.setEnabled(true);
    }
    try {
      localStorage.setItem('pepelo_music_auto', 'false');
      localStorage.setItem('pepelo_music_track', String(index));
      localStorage.setItem('pepelo_music_enabled', 'true');
    } catch {
      // ignore
    }
  };

  const handleToggleMusicAuto = () => {
    sound.unlock();
    const next = !musicAuto;
    setMusicAuto(next);
    music.setAutoTrack(next, hud.levelIndex);
    if (next) {
      setMusicTrack(getDefaultTrackForLevel(hud.levelIndex));
    }
    try {
      localStorage.setItem('pepelo_music_auto', String(next));
    } catch {
      // ignore
    }
  };

  const handleNextMusicTrack = () => {
    sound.unlock();
    const nextIdx = music.nextTrack();
    setMusicAuto(false);
    setMusicTrack(nextIdx);
    if (!musicEnabled) {
      setMusicEnabled(true);
      music.setEnabled(true);
    }
    try {
      localStorage.setItem('pepelo_music_auto', 'false');
      localStorage.setItem('pepelo_music_track', String(nextIdx));
      localStorage.setItem('pepelo_music_enabled', 'true');
    } catch {
      // ignore
    }
  };

  const handleMusicVolumeChange = (vol: number) => {
    sound.unlock();
    setMusicVolume(vol);
    music.setVolume(vol);
    try {
      localStorage.setItem('pepelo_music_volume', String(vol));
    } catch {
      // ignore
    }
  };

  const handleSelectLevel = (idx: number) => {
    setShowLevelModal(false);
    setShowHint(false);
    engineRef.current?.loadLevel(idx);
  };

  const handleInGameChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inGameChatInput.trim();
    if (!trimmed) return;
    socketRef.current?.send({ type: 'room:chat', text: trimmed });
    setInGameChatInput('');
  };

  const myMember = currentRoom?.members.find((m) => m.clientId === clientId);
  const myOnlineSlot: PlayerId = myMember?.slot ?? 1;
  const isOnlineHost = currentRoom?.hostId === clientId;

  const isNarrowPhone = viewport.w < 640;
  const isShortLandscape = viewport.h < 460;
  const soloStickSize = isNarrowPhone || isShortLandscape ? 94 : 116;
  const coopStickSize = viewport.w < 430 ? 74 : isNarrowPhone || isShortLandscape ? 84 : 104;
  const coopCompact = viewport.w < 520 || isShortLandscape;

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-[#d6e8f6]">
      {/* Isolated WebGL viewport container */}
      <div ref={mountRef} className="absolute inset-0 h-full w-full" />

      {/* Clean Top HUD Bar */}
      <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between gap-2 px-2.5 py-2 sm:gap-4 sm:px-5 sm:py-3">
        {/* Left: Level & Timer */}
        <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-slate-900/10 bg-white/95 px-2.5 py-1.5 shadow-sm sm:gap-3 sm:px-3.5 sm:py-2">
          {mode === 'online' ? (
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-display font-bold text-slate-900 whitespace-nowrap">
                Lv {hud.levelIndex + 1}/{hud.totalLevels}
              </span>
              <span className="hidden text-slate-300 sm:inline" aria-hidden="true">
                ·
              </span>
              <span className="hidden font-medium text-slate-600 whitespace-nowrap md:inline">
                {hud.levelTitle}
              </span>
              {currentRoom && (
                <>
                  <span className="text-slate-300" aria-hidden="true">
                    ·
                  </span>
                  <span className="font-mono-num font-semibold text-blue-700 whitespace-nowrap">
                    {currentRoom.code}
                  </span>
                </>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setShowLevelModal(true)}
              className="flex items-center gap-1 rounded-lg px-1 py-0.5 text-xs transition-colors hover:bg-slate-100"
              title="Pilih level"
            >
              <span className="font-display font-bold text-slate-900 whitespace-nowrap sm:text-sm">
                Lv {hud.levelIndex + 1}/{hud.totalLevels}
              </span>
              <span className="hidden font-medium text-slate-600 whitespace-nowrap md:inline">
                · {hud.levelTitle}
              </span>
              <ChevronDown className="h-3.5 w-3.5 text-slate-500" />
            </button>
          )}

          <div className="h-3.5 w-px bg-slate-200" />

          <span className="font-mono-num text-[11px] font-semibold text-slate-600 sm:text-xs">
            {formatTime(hud.elapsedSeconds)}
          </span>
        </div>

        {/* Right: Essential Controls */}
        <div className="pointer-events-auto flex items-center gap-0.5 rounded-xl border border-slate-900/10 bg-white/95 p-1 shadow-sm sm:gap-1 sm:px-2 sm:py-1">
          {mode !== 'online' && (
            <button
              type="button"
              onClick={() =>
                handleModeChange(mode === 'solo' ? 'coop' : 'solo')
              }
              className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-100"
              title="Ganti mode Solo / Berdua"
            >
              {mode === 'solo' ? (
                <>
                  <User className="h-3.5 w-3.5" />
                  <span>Solo</span>
                </>
              ) : (
                <>
                  <Users className="h-3.5 w-3.5" />
                  <span>2P</span>
                </>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => engineRef.current?.toggleCameraPov()}
            className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              hud.cameraPov === 'follow'
                ? 'bg-slate-100 text-slate-900'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
            title="Ganti sudut kamera Dekat / Luas (V)"
          >
            <Eye className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">
              {hud.cameraPov === 'follow' ? 'Dekat' : 'Luas'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setShowLobbyModal(true);
              socketRef.current?.send({
                type: 'lobby:subscribe',
                name: playerName,
              });
            }}
            className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              mode === 'online'
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
            }`}
            title="Buka Lobby Multiplayer Online"
          >
            <Globe className="h-3.5 w-3.5" />
            <span>{mode === 'online' ? 'Room' : 'Online'}</span>
          </button>

          {mode === 'online' && (
            <button
              type="button"
              onClick={() => {
                setShowInGameChat((v) => !v);
                setShowMusicMenu(false);
              }}
              className={`flex items-center justify-center rounded-lg p-1.5 transition-colors ${
                showInGameChat
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
              title="Obrolan room"
              aria-label="Obrolan room"
            >
              <MessageSquare className="h-4 w-4" />
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowHint((v) => !v)}
            className={`flex items-center justify-center rounded-lg p-1.5 transition-colors ${
              showHint
                ? 'bg-amber-100 text-amber-900'
                : 'text-slate-700 hover:bg-slate-100'
            }`}
            title="Lihat petunjuk puzzle"
            aria-label="Petunjuk puzzle"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={() => {
              sound.unlock();
              setShowMusicMenu((v) => !v);
              setShowInGameChat(false);
            }}
            className={`flex items-center justify-center rounded-lg p-1.5 transition-colors ${
              showMusicMenu
                ? 'bg-emerald-100 text-emerald-900'
                : musicEnabled && !muted
                  ? 'text-emerald-700 hover:bg-slate-100'
                  : 'text-slate-400 hover:bg-slate-100'
            }`}
            aria-label="Pilih musik latar"
            title={`Musik: ${MUSIC_TRACKS[musicTrack]?.title ?? 'Awan Pagi'}`}
          >
            <Music className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={handleToggleMute}
            className="flex items-center justify-center rounded-lg p-1.5 text-slate-700 transition-colors hover:bg-slate-100"
            aria-label={muted ? 'Nyalakan suara' : 'Matikan suara'}
            title={muted ? 'Nyalakan suara' : 'Matikan suara'}
          >
            {muted ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>

          <button
            type="button"
            onClick={() => engineRef.current?.restartLevel()}
            className="flex items-center gap-1 rounded-lg bg-slate-900 px-2 py-1.5 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-slate-800 sm:px-2.5"
            title="Ulangi level (R)"
            aria-label="Ulangi level"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Ulangi</span>
          </button>
        </div>
      </header>

      {/* Optional Hint Card (Top-Left below header) */}
      {showHint && (
        <div className="pointer-events-auto absolute left-4 top-16 z-10 mt-2 max-w-sm rounded-xl border border-amber-300/60 bg-white/95 p-3.5 shadow-md md:left-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-amber-800">
                Petunjuk · {hud.levelTitle}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {hud.levelHint}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowHint(false)}
              className="rounded px-1.5 py-0.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Optional Music Picker Popover (Top-Right below header) */}
      {showMusicMenu && (
        <div className="pointer-events-auto absolute right-2.5 top-14 z-10 mt-2 w-72 rounded-xl border border-slate-900/10 bg-white/95 p-3.5 shadow-lg sm:right-5 sm:top-16">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <div className="flex items-center gap-1.5">
              <Music className="h-3.5 w-3.5 text-emerald-700" />
              <span className="text-xs font-bold text-slate-900">
                Musik Latar
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handleNextMusicTrack}
                className="rounded-md p-1 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                title="Lagu berikutnya"
                aria-label="Lagu berikutnya"
              >
                <SkipForward className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleToggleMusicEnabled}
                className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                  musicEnabled
                    ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200/80'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {musicEnabled ? 'Aktif' : 'Mati'}
              </button>
              <button
                type="button"
                onClick={() => setShowMusicMenu(false)}
                className="rounded-md px-1.5 py-0.5 text-[11px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                Tutup
              </button>
            </div>
          </div>

          <div className="mt-2.5 flex items-center gap-2.5">
            <span className="text-[11px] font-medium text-slate-500">
              Volume
            </span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(musicVolume * 100)}
              onChange={(e) =>
                handleMusicVolumeChange(Number(e.target.value) / 100)
              }
              aria-label="Volume musik"
              className="h-1.5 flex-1 cursor-pointer accent-emerald-600"
            />
            <span className="font-mono-num w-8 text-right text-[11px] font-semibold text-slate-700">
              {Math.round(musicVolume * 100)}%
            </span>
          </div>

          <div className="mt-2.5 flex items-center justify-between rounded-lg bg-slate-50 px-2.5 py-1.5">
            <span className="text-[11px] font-medium text-slate-700">
              Otomatis sesuai level
            </span>
            <button
              type="button"
              onClick={handleToggleMusicAuto}
              className={`rounded-md px-2 py-0.5 text-[11px] font-semibold transition-colors ${
                musicAuto
                  ? 'bg-slate-900 text-white'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              {musicAuto ? 'Ya' : 'Manual'}
            </button>
          </div>

          <div className="mt-2.5 space-y-1">
            {MUSIC_TRACKS.map((tr, idx) => {
              const isActive = musicTrack === idx;
              return (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => handleSelectMusicTrack(idx)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left transition-colors ${
                    isActive
                      ? 'bg-emerald-50 text-emerald-950'
                      : 'hover:bg-slate-50 text-slate-800'
                  }`}
                >
                  <div>
                    <p className="text-xs font-semibold leading-tight">
                      {tr.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      {tr.mood}
                    </p>
                  </div>
                  {isActive && (
                    <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Optional In-Game Chat Drawer (Top-Right below header when Online) */}
      {mode === 'online' && showInGameChat && (
        <div className="pointer-events-auto absolute right-4 top-16 z-10 mt-2 flex h-64 w-72 flex-col rounded-xl border border-slate-900/10 bg-white/95 p-3 shadow-lg md:right-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
            <span className="text-xs font-bold text-slate-800">
              Obrolan · Room {currentRoom?.code}
            </span>
            <button
              type="button"
              onClick={() => setShowInGameChat(false)}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Tutup
            </button>
          </div>
          <div className="mt-2 flex-1 space-y-1.5 overflow-y-auto pr-1 text-xs">
            {chatMessages.map((msg) => (
              <div key={msg.id} className="leading-snug">
                <span
                  className={`font-semibold ${
                    msg.slot === 1
                      ? 'text-blue-700'
                      : msg.slot === 2
                        ? 'text-orange-700'
                        : 'text-slate-500'
                  }`}
                >
                  {msg.sender}:{' '}
                </span>
                <span className="text-slate-800">{msg.text}</span>
              </div>
            ))}
          </div>
          <form onSubmit={handleInGameChatSubmit} className="mt-2 flex gap-1.5">
            <input
              type="text"
              maxLength={140}
              value={inGameChatInput}
              onChange={(e) => setInGameChatInput(e.target.value)}
              placeholder="Kirim pesan..."
              className="flex-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-900 outline-none focus:border-blue-500"
            />
            <button
              type="submit"
              className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-white hover:bg-slate-800"
              aria-label="Kirim"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* On-screen Analog & Jump Controls */}
      <div className="pointer-events-none fixed inset-x-3 bottom-4 z-10 flex items-end justify-between gap-2 sm:inset-x-6 sm:bottom-5">
        {mode === 'solo' ? (
          <>
            <AnalogStick
              playerId={hud.activePlayer}
              size={soloStickSize}
              onMove={(id, dx, dz) =>
                engineRef.current?.setVirtualInput(id, dx, dz)
              }
            />
            <ActionButtons
              playerId={hud.activePlayer}
              showSwap
              compact={isShortLandscape}
              onJump={(id) => engineRef.current?.triggerVirtualJump(id)}
              onSwap={() => engineRef.current?.toggleActivePlayer()}
            />
          </>
        ) : mode === 'online' ? (
          <>
            <AnalogStick
              playerId={myOnlineSlot}
              size={soloStickSize}
              onMove={(id, dx, dz) =>
                engineRef.current?.setVirtualInput(id, dx, dz)
              }
            />
            <ActionButtons
              playerId={myOnlineSlot}
              compact={isShortLandscape}
              onJump={(id) => engineRef.current?.triggerVirtualJump(id)}
            />
          </>
        ) : (
          <>
            <div className="flex items-end gap-1.5 sm:gap-3">
              <AnalogStick
                playerId={1}
                label="P1"
                size={coopStickSize}
                onMove={(id, dx, dz) =>
                  engineRef.current?.setVirtualInput(id, dx, dz)
                }
              />
              <ActionButtons
                playerId={1}
                label="P1"
                compact={coopCompact}
                onJump={(id) => engineRef.current?.triggerVirtualJump(id)}
              />
            </div>
            <div className="flex items-end gap-1.5 sm:gap-3">
              <ActionButtons
                playerId={2}
                label="P2"
                compact={coopCompact}
                onJump={(id) => engineRef.current?.triggerVirtualJump(id)}
              />
              <AnalogStick
                playerId={2}
                label="P2"
                size={coopStickSize}
                onMove={(id, dx, dz) =>
                  engineRef.current?.setVirtualInput(id, dx, dz)
                }
              />
            </div>
          </>
        )}
      </div>

      {/* Level Complete Modal */}
      {hud.isLevelComplete && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950/45 p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-900/10 bg-white p-6 shadow-2xl">
            <p className="text-xs font-semibold text-emerald-700">
              Level {hud.levelIndex + 1} Selesai
            </p>
            <h2 className="font-display mt-1 text-2xl font-bold text-slate-900">
              {hud.isAllComplete
                ? 'Semua Level Tamat!'
                : `${hud.levelTitle} Berhasil`}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {hud.isAllComplete
                ? 'Hebat! Biru dan Oranye berhasil bekerja sama menyelesaikan seluruh menara teka-teki.'
                : 'Biru dan Oranye berhasil masuk portal secara bersamaan.'}
            </p>

            <div className="mt-4 flex items-center gap-4 border-y border-slate-100 py-3 text-xs text-slate-500">
              <span>
                Waktu:{' '}
                <strong className="font-mono-num text-slate-900">
                  {formatTime(hud.elapsedSeconds)}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Progres:{' '}
                <strong className="font-mono-num text-slate-900">
                  {completedLevels.length}/{LEVELS.length} Level
                </strong>
              </span>
            </div>

            <div className="mt-5 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => engineRef.current?.restartLevel()}
                className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
              >
                Main Ulang
              </button>

              {mode === 'online' ? (
                isOnlineHost ? (
                  <button
                    type="button"
                    onClick={() =>
                      socketRef.current?.send({ type: 'room:next_level' })
                    }
                    className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                  >
                    <span>
                      {hud.isAllComplete
                        ? 'Main dari Level 1'
                        : 'Level Berikutnya'}
                    </span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <span className="text-xs font-medium text-slate-500">
                    Menunggu host lanjut...
                  </span>
                )
              ) : (
                <button
                  type="button"
                  onClick={() => engineRef.current?.nextLevel()}
                  className="flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
                >
                  <span>
                    {hud.isAllComplete
                      ? 'Main dari Level 1'
                      : 'Level Berikutnya'}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Level Selection Modal */}
      {showLevelModal && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-slate-950/45 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-900/10 bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900">
                  Pilih Level
                </h2>
                <p className="mt-0.5 text-xs text-slate-500">
                  5 misi puzzle co-op · Klik untuk langsung bermain
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowLevelModal(false)}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                Tutup
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-100">
              {LEVELS.map((lv, idx) => {
                const cleared = completedLevels.includes(idx);
                const active = hud.levelIndex === idx;
                return (
                  <button
                    key={lv.id}
                    type="button"
                    onClick={() => handleSelectLevel(idx)}
                    className={`flex w-full items-center justify-between gap-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                      active ? 'bg-slate-50' : ''
                    }`}
                  >
                    <div className="px-2">
                      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                        <span className="font-mono-num text-xs text-slate-500">
                          0{lv.id}.
                        </span>
                        <span>{lv.title}</span>
                      </div>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {lv.subtitle}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 px-2 text-xs font-medium shrink-0">
                      {cleared && (
                        <span className="flex items-center gap-1 text-emerald-700">
                          <Check className="h-3.5 w-3.5" />
                          Selesai
                        </span>
                      )}
                      {active && !cleared && (
                        <span className="text-blue-600">Aktif</span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Multiplayer Lobby Modal */}
      {showLobbyModal && (
        <LobbyModal
          connected={wsConnected}
          connectionState={wsState}
          transport={wsTransport}
          onReconnect={() => socketRef.current?.reconnectNow()}
          clientId={clientId}
          playerName={playerName}
          onChangeName={handleChangeName}
          rooms={lobbyRooms}
          currentRoom={currentRoom}
          chatMessages={chatMessages}
          errorText={lobbyError}
          onClearError={() => setLobbyError(null)}
          onCreateRoom={(roomName, levelIndex, isPublic) =>
            socketRef.current?.send({
              type: 'room:create',
              name: playerName,
              roomName,
              levelIndex,
              isPublic,
              resumeToken: resumeTokenRef.current,
            })
          }
          onJoinRoom={(code) =>
            socketRef.current?.send({
              type: 'room:join',
              name: playerName,
              code,
              resumeToken: resumeTokenRef.current,
            })
          }
          onLeaveRoom={handleLeaveOnlineRoom}
          onChooseSlot={(slot) =>
            socketRef.current?.send({ type: 'room:choose_slot', slot })
          }
          onToggleReady={(ready) =>
            socketRef.current?.send({ type: 'room:ready', ready })
          }
          onSetLevel={(levelIndex) =>
            socketRef.current?.send({ type: 'room:set_level', levelIndex })
          }
          onStartGame={() => socketRef.current?.send({ type: 'room:start' })}
          onSendChat={(text) =>
            socketRef.current?.send({ type: 'room:chat', text })
          }
          onClose={() => setShowLobbyModal(false)}
        />
      )}
    </div>
  );
}
