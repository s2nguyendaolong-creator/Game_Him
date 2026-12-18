import React, { useEffect, useRef, useState } from 'react';
import type {
  ActiveJobStartResponse,
  AvatarOutfit,
  CharacterRole,
  ChatMessage,
  HeartBurstEvent,
  JobCompleteResponse,
  MainShopModel,
  PetActionAnimationEvent,
  PetId,
  PetState,
  RoomState,
} from '../../shared/types';
import { BottomNav, type NavTab } from './components/BottomNav';
import { CoopAdventureModal } from './components/CoopAdventureModal';
import { CoupleModal } from './components/CoupleModal';
import { FarmPanel } from './components/FarmPanel';
import { HomeScene } from './components/HomeScene';
import { JobsPanel } from './components/JobsPanel';
import { JuiceEffects, triggerCoinJuice } from './components/JuiceEffects';
import { LobbyScreen } from './components/LobbyScreen';
import { LuckyEventBanner } from './components/LuckyEventBanner';
import { MainShopPanel } from './components/MainShopPanel';
import { PetCarePanel } from './components/PetCarePanel';
import { QuickChatBar } from './components/QuickChatBar';
import { TopStatusBar } from './components/TopStatusBar';
import { WardrobeModal } from './components/WardrobeModal';
import { getSocket } from './services/socket';
import { sound } from './services/sound';
import {
  scheduleLocalMirrorBackup,
  syncAndAutoRecoverMirror,
  type SaveHealthInfo,
} from './services/localMirrorSave';

interface SessionInfo {
  roomCode: string;
  role: CharacterRole;
  displayName: string;
}

const STORAGE_KEY = 'nha_cua_him_xi_session_v1';

export default function App() {
  const [session, setSession] = useState<SessionInfo | null>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('room')) return null;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SessionInfo) : null;
    } catch {
      return null;
    }
  });

  const [initialRoomCode] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return params.get('room')?.toUpperCase() || '';
  });

  const [room, setRoom] = useState<RoomState | null>(null);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [wardrobeOpen, setWardrobeOpen] = useState(false);
  const [coupleOpen, setCoupleOpen] = useState(false);
  const [coopOpen, setCoopOpen] = useState(false);
  const [saveHealth, setSaveHealth] = useState<SaveHealthInfo | null>(null);
  const mirrorSyncedOnceRef = useRef(false);
  const [hearts, setHearts] = useState<HeartBurstEvent[]>([]);
  const [petSpeech, setPetSpeech] = useState<Partial<Record<PetId, string>>>({});
  const [petAnims, setPetAnims] = useState<Partial<Record<PetId, PetActionAnimationEvent>>>({});
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  };

  // Tự động đổi nhạc nền (BGM) êm dịu theo khu vực đang chơi
  useEffect(() => {
    if (!session) return;
    if (activeTab === 'market') sound.setBgmTheme('shop');
    else if (activeTab === 'farm') sound.setBgmTheme('farm');
    else sound.setBgmTheme('home');
  }, [activeTab, session]);

  // Lớp bảo vệ 2: Tự động kiểm tra khôi phục sau khi Render update & lưu gương dữ liệu xuống điện thoại
  useEffect(() => {
    if (!room) return;
    if (!mirrorSyncedOnceRef.current) {
      mirrorSyncedOnceRef.current = true;
      void syncAndAutoRecoverMirror({
        onStatus: setSaveHealth,
        onRecovered: (msg) => {
          sound.playWin();
          showToast(msg);
        },
      });
    } else {
      scheduleLocalMirrorBackup(setSaveHealth);
    }
  }, [room]);

  useEffect(() => {
    if (!room) return;
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        void syncAndAutoRecoverMirror({ onStatus: setSaveHealth });
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [room]);

  useEffect(() => {
    if (!session) return;

    const socket = getSocket();

    const joinRoom = () => {
      socket.emit(
        'room:join',
        {
          roomCode: session.roomCode,
          role: session.role,
          displayName: session.displayName,
        },
        (res: { ok: boolean; error?: string; state?: RoomState }) => {
          if (!res.ok || !res.state) {
            localStorage.removeItem(STORAGE_KEY);
            setSession(null);
            setRoom(null);
            return;
          }
          setRoom(res.state);
        }
      );
    };

    if (socket.connected) {
      joinRoom();
    }
    socket.on('connect', joinRoom);

    socket.on('room:state', (nextState: RoomState) => {
      setRoom(nextState);
    });

    socket.on(
      'player:moved',
      (data: { role: CharacterRole; pos: { x: number; y: number }; facing: 'left' | 'right' }) => {
        setRoom((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            players: {
              ...prev.players,
              [data.role]: {
                ...prev.players[data.role],
                pos: data.pos,
                facing: data.facing,
              },
            },
          };
        });
      }
    );

    socket.on(
      'player:outfit_updated',
      (data: { role: CharacterRole; outfit: AvatarOutfit }) => {
        setRoom((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            players: {
              ...prev.players,
              [data.role]: {
                ...prev.players[data.role],
                outfit: data.outfit,
              },
            },
          };
        });
      }
    );

    socket.on('pets:updated', (pets: RoomState['pets']) => {
      setRoom((prev) => (prev ? { ...prev, pets: { ...prev.pets, ...pets } } : prev));
    });

    socket.on('pet:patted', (data: { pet: PetState; byRole: CharacterRole }) => {
      sound.playBark(data.pet.id);
      setRoom((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          pets: {
            ...prev.pets,
            [data.pet.id]: data.pet,
          },
        };
      });
      const lines =
        data.pet.id === 'him'
          ? ['Gâu gâu! Đã quá 🐾', 'Mông tròn vẫy vẫy! 💛', 'Hĩm canh nhà nè! 🛡️']
          : data.pet.id === 'xi'
            ? ['Ẳng ẳng! Yêu quá 🖤', 'Xí mang lộc tới nè! ✨', 'Hí hí, thích quá! 🎀']
            : data.pet.id === 'sau'
              ? ['Meow~ Sâu chạy trước nha! 💨', 'Vồ hụt cuộn len rồi! 🧶', 'Lông Himalaya mượt chưa! ✨']
              : ['Tẹt mặt tẹt giận rồi đó! 😾', 'Meow~ gãi cằm nữa đi! 💛', 'Tẹt Ba Tư sang chảnh nè! 👑'];
      const picked = lines[Math.floor(Math.random() * lines.length)];
      setPetSpeech((prev) => ({ ...prev, [data.pet.id]: picked }));
      window.setTimeout(() => {
        setPetSpeech((prev) => ({ ...prev, [data.pet.id]: undefined }));
      }, 2200);
    });

    socket.on('chat:message', (msg: ChatMessage) => {
      setRoom((prev) =>
        prev ? { ...prev, recentMessages: [...prev.recentMessages.slice(-24), msg] } : prev
      );
    });

    socket.on('heart:burst', (burst: HeartBurstEvent) => {
      sound.playHeart();
      setHearts((prev) => [...prev, burst]);
      window.setTimeout(() => {
        setHearts((prev) => prev.filter((h) => h.id !== burst.id));
      }, 1300);
    });

    socket.on('pet:animation', (anim: PetActionAnimationEvent) => {
      if (anim.actionType === 'drink') sound.playWater();
      else if (anim.actionType === 'eat') sound.playEat();
      else if (anim.actionType === 'spa') sound.playSpa();
      else sound.playBark(anim.petId);
      setPetAnims((prev) => ({ ...prev, [anim.petId]: anim }));
      window.setTimeout(() => {
        setPetAnims((prev) =>
          prev[anim.petId]?.id === anim.id ? { ...prev, [anim.petId]: undefined } : prev
        );
      }, 3200);
    });

    return () => {
      socket.off('connect', joinRoom);
      socket.off('room:state');
      socket.off('player:moved');
      socket.off('player:outfit_updated');
      socket.off('pets:updated');
      socket.off('pet:patted');
      socket.off('chat:message');
      socket.off('heart:burst');
      socket.off('pet:animation');
    };
  }, [session]);

  const handleJoinSuccess = (roomCode: string, role: CharacterRole, displayName: string) => {
    const nextSession: SessionInfo = { roomCode, role, displayName };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextSession));
    const url = new URL(window.location.href);
    url.searchParams.delete('room');
    window.history.replaceState({}, '', url.toString());
    setSession(nextSession);
  };

  const handleLeaveRoom = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
    setRoom(null);
  };

  if (!session) {
    return <LobbyScreen initialRoomCode={initialRoomCode} onJoinSuccess={handleJoinSuccess} />;
  }

  if (!room) {
    return (
      <div className="h-dvh w-full bg-amber-50 flex flex-col items-center justify-center gap-2">
        <div className="text-4xl animate-bounce">🐾</div>
        <div className="text-sm font-black text-amber-900">Đang mở cửa Nhà của Hĩm Xí...</div>
      </div>
    );
  }

  const socket = getSocket();

  return (
    <div className="h-dvh w-full bg-amber-100/70 flex justify-center overflow-hidden">
      {/* Khung Mobile Portrait gọn gàng trên cả điện thoại lẫn máy tính */}
      <div className="w-full max-w-md h-dvh bg-amber-50 shadow-2xl flex flex-col relative overflow-hidden sm:border-x-2 sm:border-amber-200">
        <JuiceEffects />
        <TopStatusBar
          room={room}
          myRole={session.role}
          saveHealth={saveHealth}
          onLeaveRoom={handleLeaveRoom}
          onOpenCouple={() => setCoupleOpen(true)}
          onOpenCoop={() => setCoopOpen(true)}
        />

        {room.activeLuckyEvent && !room.activeLuckyEvent.claimed && (
          <LuckyEventBanner
            event={room.activeLuckyEvent}
            onClaim={(eventId) =>
              socket.emit(
                'lucky:claim',
                { eventId },
                (res: { ok: boolean; error?: string; summary?: string }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Không nhận được sự kiện!');
                  } else {
                    sound.playLucky();
                    triggerCoinJuice('🍀 Lộc 12h từ Hĩm & Xí!', true);
                    showToast(`🍀 ${res.summary}`);
                  }
                }
              )
            }
          />
        )}

        {toast && (
          <div className="fixed top-14 left-1/2 -translate-x-1/2 z-[90] px-4 py-2 rounded-full bg-stone-900/95 text-white text-xs font-extrabold shadow-xl max-w-[90%] text-center pointer-events-none">
            {toast}
          </div>
        )}

        {activeTab === 'home' ? (
          <>
            <HomeScene
              room={room}
              myRole={session.role}
              hearts={hearts}
              petSpeech={petSpeech}
              petAnims={petAnims}
              onMove={(x, y) => socket.emit('player:move', { x, y })}
              onPatPet={(petId) => socket.emit('pet:pat', { petId })}
              onQuickFeed={(petId) =>
                socket.emit(
                  'pet:care',
                  { petId, itemId: 'food_kibble', payFrom: 'shared' },
                  (res: { ok: boolean; error?: string; message?: string }) => {
                    showToast(res.ok ? res.message || 'Đang ăn ngon lành! 🥣' : res.error || 'Lỗi!');
                  }
                )
              }
              onQuickDrink={(petId) =>
                socket.emit(
                  'pet:drink',
                  { petId },
                  (res: { ok: boolean; error?: string; message?: string }) => {
                    if (!res.ok) showToast(res.error || 'Không uống được!');
                  }
                )
              }
              onOpenWardrobe={() => {
                sound.playPop();
                setWardrobeOpen(true);
              }}
              onOpenPetCare={() => {
                sound.playPop();
                setActiveTab('shop');
              }}
              onBuyFurniture={(furnitureId, x, y) =>
                socket.emit(
                  'furniture:buy',
                  { furnitureId, x, y },
                  (res: { ok: boolean; error?: string }) => {
                    if (!res.ok) {
                      sound.playAlert();
                      showToast(res.error || 'Không mua được nội thất!');
                    } else {
                      sound.playCoin();
                      showToast('🛋️ Đã đặt nội thất mới! Chạm vào đồ trên sàn để di chuyển.');
                    }
                  }
                )
              }
              onMoveFurniture={(placementId, x, y) => {
                sound.playPop();
                socket.emit('furniture:move', { placementId, x, y });
              }}
              onTransformFurniture={(placementId, scale, flipX) => {
                socket.emit('furniture:transform', { placementId, scale, flipX });
              }}
              onChangeFurnitureSkin={(placementId, skinId) => {
                socket.emit('furniture:skin', { placementId, skinId });
                showToast('🎨 Đã đổi ngoại trang (Skin) cho món đồ!');
              }}
              onPinFurniture={(placementId, pinned) => {
                socket.emit('furniture:pin', { placementId, pinned });
                showToast(pinned ? '📌 Đã ghim cố định vị trí món đồ!' : '🔓 Đã bỏ ghim — có thể kéo di chuyển!');
              }}
              onRemoveFurniture={(placementId) => {
                sound.playPop();
                socket.emit('furniture:remove', { placementId });
              }}
              onExpandHouse={() =>
                socket.emit(
                  'house:expand',
                  (res: { ok: boolean; error?: string; areaName?: string }) => {
                    if (!res.ok) {
                      sound.playAlert();
                      showToast(res.error || 'Không mở rộng được nhà!');
                    } else {
                      sound.playPerfect();
                      triggerCoinJuice(`🏡 Mở rộng: ${res.areaName}!`, true);
                      showToast(`🎉 Đã mở rộng: ${res.areaName}!`);
                    }
                  }
                )
              }
              onRenovateRoom={(slotId, styleId, price, label) =>
                socket.emit(
                  'house:renovate',
                  { slotId, styleId, price, label },
                  (res: { ok: boolean; error?: string }) => {
                    if (!res.ok) {
                      sound.playAlert();
                      showToast(res.error || 'Chưa thể cải tạo mục này!');
                    } else {
                      sound.playPerfect(2);
                      showToast(`🔨 Đã cải tạo "${label}"!`);
                    }
                  }
                )
              }
              onClaimLivingChest={() =>
                socket.emit(
                  'house:claim_chest',
                  (res: { ok: boolean; error?: string; reward?: number }) => {
                    if (!res.ok) {
                      sound.playAlert();
                      showToast(res.error || 'Chưa đủ điều kiện mở rương!');
                    } else {
                      sound.playWin();
                      triggerCoinJuice(`🎁 Rương Phòng Khách +${Math.round((res.reward || 500000) / 1000)}k!`, true);
                      showToast('🎁 Đã mở Rương Hoàn Thành Phòng Khách (+500.000đ Quỹ chung)!');
                    }
                  }
                )
              }
              onSaveLayout={(slotKey, name) =>
                socket.emit('house:save_layout', { slotKey, name }, (res: { ok: boolean; error?: string }) => {
                  if (!res.ok) showToast(res.error || 'Không lưu được Layout!');
                  else {
                    sound.playPop();
                    showToast(`💾 Đã lưu bố cục vào ô "${name}"!`);
                  }
                })
              }
              onLoadLayout={(slotKey) =>
                socket.emit(
                  'house:load_layout',
                  { slotKey },
                  (res: { ok: boolean; error?: string; name?: string }) => {
                    if (!res.ok) showToast(res.error || 'Không nạp được Layout!');
                    else {
                      sound.playPerfect(1);
                      showToast(`🏡 Đã đổi sang bố cục "${res.name}"!`);
                    }
                  }
                )
              }
            />
            <QuickChatBar
              messages={room.recentMessages}
              onSendChat={(text) => socket.emit('player:chat', { text })}
              onSendHeart={() => socket.emit('player:heart')}
              onContributeFund={(amount) =>
                socket.emit(
                  'fund:contribute',
                  { amount },
                  (res: { ok: boolean; error?: string }) => {
                    if (!res.ok) showToast(res.error || 'Không góp quỹ được!');
                    else showToast(`Đã góp ${(amount / 1000).toFixed(0)}k vào Quỹ chung! 💰`);
                  }
                )
              }
            />
          </>
        ) : activeTab === 'farm' ? (
          <FarmPanel
            room={room}
            onPlant={(plotIndex, cropId, payFrom) =>
              socket.emit(
                'farm:plant',
                { plotIndex, cropId, payFrom },
                (res: { ok: boolean; error?: string; message?: string }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Không gieo được hạt!');
                  } else {
                    sound.playPlant();
                    showToast(res.message || 'Đã gieo hạt!');
                  }
                }
              )
            }
            onHarvest={(plotIndex) =>
              socket.emit(
                'farm:harvest',
                { plotIndex },
                (res: { ok: boolean; error?: string; cropName?: string; yieldQty?: number }) => {
                  if (!res.ok) showToast(res.error || 'Chưa thu hoạch được!');
                  else {
                    sound.playHarvest();
                    showToast(`🌾 Thu hoạch +${res.yieldQty} ${res.cropName} vào Kho!`);
                  }
                }
              )
            }
            onExpandPlots={() =>
              socket.emit(
                'farm:expand_plots',
                (res: { ok: boolean; error?: string; newCount?: number }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Không mở thêm ô đất được!');
                  } else {
                    sound.playPerfect();
                    showToast(`🌱 Đã mở rộng nông trại lên ${res.newCount} ô đất!`);
                  }
                }
              )
            }
            onBuyAnimal={(animalType) =>
              socket.emit(
                'farm:buy_animal',
                { animalType },
                (res: { ok: boolean; error?: string; name?: string }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Không xây chuồng được!');
                  } else {
                    sound.playPerfect();
                    showToast(`🐄 Đã xây ${res.name}!`);
                  }
                }
              )
            }
            onFeedAnimal={(animalType) =>
              socket.emit(
                'farm:feed_animal',
                { animalType },
                (res: { ok: boolean; error?: string; message?: string }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Không cho ăn được!');
                  } else {
                    sound.playEat();
                    showToast(res.message || 'Đã cho ăn!');
                  }
                }
              )
            }
            onCollectAnimal={(animalType) =>
              socket.emit(
                'farm:collect_animal',
                { animalType },
                (res: { ok: boolean; error?: string; produceName?: string; yieldQty?: number }) => {
                  if (!res.ok) showToast(res.error || 'Chưa thu được!');
                  else {
                    sound.playAnimal(animalType);
                    showToast(`🧺 Thu hoạch +${res.yieldQty} ${res.produceName} vào Kho!`);
                  }
                }
              )
            }
            onCraft={(recipeId) =>
              socket.emit(
                'farm:craft',
                { recipeId },
                (res: { ok: boolean; error?: string; productName?: string }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Chưa đủ nguyên liệu!');
                  } else {
                    sound.playPerfect(2);
                    triggerCoinJuice(`🍰 +1 ${res.productName}!`, true);
                    showToast(`🍰 Đã chế biến +1 ${res.productName} vào Kho Chợ!`);
                  }
                }
              )
            }
            onFulfillTruckOrder={() =>
              socket.emit(
                'farm:truck_fulfill',
                (res: { ok: boolean; error?: string; rewardCash?: number; rewardXp?: number }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Chưa đủ hàng giao sỉ!');
                  } else {
                    sound.playWin();
                    triggerCoinJuice(`🚚 +${Math.round((res.rewardCash || 0) / 1000)}k • +${res.rewardXp} EXP`, true);
                    showToast(`🚚 Giao đơn sỉ thành công! +${res.rewardCash?.toLocaleString('vi-VN')}đ`);
                  }
                }
              )
            }
            onSellProduce={(produceId, quantity) =>
              socket.emit(
                'farm:sell',
                { produceId, quantity },
                (res: { ok: boolean; error?: string; proceeds?: number; ratePct?: number }) => {
                  if (!res.ok) showToast(res.error || 'Không bán được!');
                  else {
                    sound.playCashRegister();
                    triggerCoinJuice(
                      `+${Math.round((res.proceeds || 0) / 1000)}k 🌾`,
                      (res.ratePct || 0) >= 15
                    );
                    showToast(
                      `💸 Bán thành công +${res.proceeds?.toLocaleString('vi-VN')}đ (${
                        (res.ratePct || 0) >= 0 ? `+${res.ratePct}%` : `${res.ratePct}%`
                      })!`
                    );
                  }
                }
              )
            }
            onRefreshRates={() =>
              socket.emit('farm:refresh_rates', () => {
                sound.playPop();
                showToast('📈 Đã cập nhật phiên tỉ giá Nông Sản mới!');
              })
            }
          />
        ) : activeTab === 'jobs' ? (
          <JobsPanel
            room={room}
            myRole={session.role}
            onStartJob={(jobId, isMystery, fastMode) =>
              new Promise<ActiveJobStartResponse>((resolve) => {
                socket.emit(
                  'job:start',
                  { jobId, isMystery, fastMode },
                  (res: ActiveJobStartResponse) => {
                    if (!res.ok) showToast(res.error || 'Không bắt đầu ca làm được!');
                    resolve(res);
                  }
                );
              })
            }
            onCompleteJob={(sessionId, score, hitRate) =>
              new Promise<JobCompleteResponse>((resolve) => {
                socket.emit(
                  'job:complete',
                  { sessionId, score, hitRate },
                  (res: JobCompleteResponse) => {
                    resolve(res);
                  }
                );
              })
            }
            onRest={() =>
              socket.emit(
                'player:rest',
                (res: { ok: boolean; error?: string; energy: number; restLeft: number }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Đã hết lượt nghỉ ngơi hôm nay!');
                  } else {
                    sound.playPop();
                    showToast(`☕ Đã nghỉ ngơi! Năng lượng: ${res.energy}/100⚡ (Còn ${res.restLeft}/2 lượt)`);
                  }
                }
              )
            }
            onHealInjury={(payFrom) =>
              socket.emit(
                'player:heal',
                { payFrom },
                (res: { ok: boolean; error?: string; cost?: number }) => {
                  if (!res.ok) showToast(res.error || 'Chưa chữa thương được!');
                  else showToast(`🏥 Đã khỏi vết thương (-${res.cost?.toLocaleString('vi-VN')}đ)!`);
                }
              )
            }
          />
        ) : activeTab === 'market' ? (
          <MainShopPanel
            room={room}
            myRole={session.role}
            onSelectModel={(model: MainShopModel) =>
              socket.emit('shop:select_model', { model }, (res: { ok: boolean; error?: string }) => {
                if (!res.ok) {
                  sound.playAlert();
                  showToast(res.error || 'Lỗi chọn tiệm!');
                } else {
                  sound.playDoorbell();
                  showToast(
                    model === 'flower_shop' ? '💐 Đã mở Tiệm Hoa Tươi!' : '🏪 Đã mở Tiệm Tạp Hóa!'
                  );
                }
              })
            }
            onBuyStock={(itemId, quantity, payFrom) =>
              socket.emit(
                'shop:buy_stock',
                { itemId, quantity, payFrom },
                (res: { ok: boolean; error?: string; totalCost?: number; discountApplied?: boolean }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Không nhập được hàng!');
                  } else {
                    sound.playCoin();
                    showToast(
                      `📦 Đã nhập +${quantity} (-${res.totalCost?.toLocaleString('vi-VN')}đ)${
                        res.discountApplied ? ' [Giảm 10% Nam]' : ''
                      }`
                    );
                  }
                }
              )
            }
            onLiquidateStock={(shopModel, itemId, quantity) =>
              socket.emit(
                'shop:liquidate',
                { shopModel, itemId, quantity },
                (res: { ok: boolean; error?: string; proceeds?: number; pnl?: number }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Không xả kho được!');
                  } else {
                    if ((res.pnl || 0) >= 0) sound.playCashRegister();
                    else sound.playAlert();
                    showToast(
                      (res.pnl || 0) < 0
                        ? `📉 Đã Cắt Lỗ thu về ${res.proceeds?.toLocaleString('vi-VN')}đ (Lỗ ${Math.abs(res.pnl || 0).toLocaleString('vi-VN')}đ)`
                        : `📈 Đã Chốt Lời thu về ${res.proceeds?.toLocaleString('vi-VN')}đ (+${res.pnl?.toLocaleString('vi-VN')}đ)`
                    );
                  }
                }
              )
            }
            onRefreshMarket={() =>
              socket.emit('shop:refresh_market', () => {
                sound.playPop();
                showToast('🔄 Giá thị trường vừa biến động phiên mới!');
              })
            }
            onSellOrder={(shopModel, customerId, requiredItemIds, offeredItems) =>
              new Promise((resolve) => {
                socket.emit(
                  'shop:sell_order',
                  { shopModel, customerId, requiredItemIds, offeredItems },
                  (res: { ok: boolean; isPerfect?: boolean; perfectMultiplier?: number; earned?: number }) => {
                    if (res.ok) {
                      if (res.isPerfect) {
                        sound.playPerfect(res.perfectMultiplier || 1);
                        triggerCoinJuice(
                          res.perfectMultiplier && res.perfectMultiplier > 1
                            ? `🌟 PERFECT x${res.perfectMultiplier}! +${Math.round((res.earned || 0) / 1000)}k`
                            : `✨ PERFECT! +${Math.round((res.earned || 0) / 1000)}k`,
                          true
                        );
                      } else {
                        sound.playCashRegister();
                        if (res.earned) triggerCoinJuice(`+${Math.round(res.earned / 1000)}k 🪙`);
                      }
                    } else {
                      sound.playAlert();
                    }
                    resolve(res as never);
                  }
                );
              })
            }
          />
        ) : (
          <PetCarePanel
            room={room}
            myRole={session.role}
            onCarePet={(petId, itemId, payFrom) =>
              socket.emit(
                'pet:care',
                { petId, itemId, payFrom },
                (res: { ok: boolean; error?: string; message?: string }) => {
                  showToast(res.ok ? res.message || 'Đã chăm sóc!' : res.error || 'Lỗi!');
                }
              )
            }
            onPlayTogether={(petId) =>
              socket.emit(
                'pet:play_together',
                { petId },
                (res: { ok: boolean; message: string }) => {
                  if (res.ok) {
                    sound.playBark(petId);
                    sound.playHeart();
                  }
                  showToast(res.message);
                }
              )
            }
            onVetTreat={(petId) =>
              socket.emit(
                'pet:vet_treat',
                { petId },
                (res: { ok: boolean; error?: string; cost?: number; nextCost?: number }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Chưa thể chữa bệnh!');
                  } else {
                    sound.playSpa();
                    showToast(
                      `🩺 Đã chữa khỏi (-${res.cost?.toLocaleString('vi-VN')}đ)! Lần sau: ${res.nextCost?.toLocaleString('vi-VN')}đ`
                    );
                  }
                }
              )
            }
            onChangePetAccessory={(petId, accessory) => {
              socket.emit('pet:accessory', { petId, accessory });
              showToast(`🎀 Đã đeo phụ kiện mới cho ${petId === 'him' ? 'Hĩm' : 'Xí'}!`);
            }}
            onTriggerLuckyTest={() =>
              socket.emit('lucky:trigger_test', () => showToast('🍀 Đã gọi Sự Kiện May Mắn 12h!'))
            }
            onSimulateStressTest={(petId) =>
              socket.emit(
                'pet:simulate_stress_test',
                { petId },
                (res: { ok: boolean; status: string }) => {
                  showToast(`🧪 Đã chuyển trạng thái ${petId === 'him' ? 'Hĩm' : 'Xí'} -> ${res.status}`);
                }
              )
            }
          />
        )}

        <BottomNav
          activeTab={activeTab}
          onSelect={(tab) => {
            sound.playTab();
            setActiveTab(tab);
          }}
        />

        {wardrobeOpen && (
          <WardrobeModal
            role={session.role}
            displayName={room.players[session.role].displayName}
            outfit={room.players[session.role].outfit}
            wallet={room.players[session.role].wallet}
            sharedFund={room.sharedFund}
            onUpdateOutfit={(partial) => socket.emit('player:outfit', partial)}
            onBuyFashion={(item, payFrom) =>
              socket.emit(
                'player:buy_fashion',
                {
                  itemId: item.id,
                  slot: item.slot,
                  price: item.price,
                  itemName: item.name,
                  payFrom,
                },
                (res: { ok: boolean; error?: string }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Không mua được trang phục!');
                  } else {
                    sound.playPerfect(2);
                    triggerCoinJuice(`🛍️ Đã sắm ${item.name}!`, true);
                    showToast(`🛍️ Đã mua & mặc "${item.name}"!`);
                  }
                }
              )
            }
            onClose={() => setWardrobeOpen(false)}
          />
        )}

        {coupleOpen && (
          <CoupleModal
            room={room}
            onClaimDailyQuest={(questId) =>
              socket.emit(
                'daily:claim',
                { questId },
                (res: { ok: boolean; error?: string; rewardCash?: number; rewardXp?: number }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Chưa nhận được!');
                  } else {
                    sound.playCoin();
                    triggerCoinJuice(`+${Math.round((res.rewardCash || 0) / 1000)}k • +${res.rewardXp} EXP`, true);
                    showToast(`📋 Nhận thưởng Daily thành công!`);
                  }
                }
              )
            }
            onClaimDailyChest={(milestone) =>
              socket.emit(
                'daily:chest',
                { milestone },
                (res: { ok: boolean; error?: string; rewardCash?: number; bonusText?: string }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Chưa mở được rương!');
                  } else {
                    sound.playWin();
                    triggerCoinJuice(`🎁 Rương ${milestone}: +${Math.round((res.rewardCash || 0) / 1000)}k!`, true);
                    showToast(`🎁 Mở Rương ${milestone}: +${res.rewardCash?.toLocaleString('vi-VN')}đ (${res.bonusText})!`);
                  }
                }
              )
            }
            onDailyCheckIn={() =>
              socket.emit(
                'daily:checkin',
                (res: { ok: boolean; error?: string; streakDays?: number; rewardCash?: number }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Đã điểm danh rồi!');
                  } else {
                    sound.playPerfect(2);
                    triggerCoinJuice(`🔥 Ngày ${res.streakDays}/7 +${Math.round((res.rewardCash || 0) / 1000)}k!`, true);
                    showToast(`🔥 Điểm danh Ngày ${res.streakDays}/7 thành công!`);
                  }
                }
              )
            }
            onBuyUpgrade={(upgradeId) =>
              socket.emit(
                'upgrade:buy',
                { upgradeId },
                (res: { ok: boolean; error?: string; newLevel?: number }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Chưa nâng cấp được!');
                  } else {
                    sound.playWin();
                    triggerCoinJuice(`⚡ Nâng cấp Lv.${res.newLevel}!`, true);
                    showToast(`⚡ Đã nâng cấp lên Lv.${res.newLevel} (+60 EXP)!`);
                  }
                }
              )
            }
            onClaimLevelReward={(level) =>
              socket.emit(
                'level:claim',
                { level },
                (res: { ok: boolean; error?: string; rewardCash?: number }) => {
                  if (!res.ok) {
                    sound.playAlert();
                    showToast(res.error || 'Chưa nhận được quà mốc này!');
                  } else {
                    sound.playWin();
                    triggerCoinJuice(`🌟 Quà Lv.${level} +${Math.round((res.rewardCash || 0) / 1000)}k!`, true);
                    showToast(`🌟 Nhận Quà Mốc Lv.${level} (+${res.rewardCash?.toLocaleString('vi-VN')}đ)!`);
                  }
                }
              )
            }
            onClose={() => setCoupleOpen(false)}
          />
        )}

        {coopOpen && (
          <CoopAdventureModal
            room={room}
            myRole={session.role}
            socket={socket}
            onClose={() => setCoopOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
