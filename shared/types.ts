export type CharacterRole = 'male' | 'female';
export type PetId = 'him' | 'xi' | 'sau' | 'tet';

export interface Position {
  x: number; // 0..100 (% width of room floor)
  y: number; // 0..100 (% height of room floor)
}

export interface AvatarOutfit {
  body: string; // VD: 'basics_body1'..'basics_body5'
  eyes: string; // VD: 'basics_eyes1'..'basics_eyes5'
  eyelashes: string; // VD: 'basics_eyelashes1'..'basics_eyelashes5'
  eyebrow: string; // VD: 'basics_eyebrow1'..'basics_eyebrow5'
  mouth: string; // VD: 'basics_mouth1'..'basics_mouth4'
  hair: string; // VD: 'basics_hairA_1'..'basics_hairE_5'
  top: string; // VD: 'basics_top1', 'basics_topB_1', 'basics_topC_1'
  bottom: string; // VD: 'basics_bottom1', 'basics_bottomB_1', 'basics_bottomC_1'
  shoes: string; // VD: 'basics_shoes1'..'basics_shoes5'
  themeSet?: string; // Trang phục chủ đề (Đồ đôi, Đồng phục nghề, Lễ hội...)
  hat?: string; // Mũ / Bờm / Khăn đóng / Kính
  prop?: string; // Phụ kiện cầm tay / đeo kèm
  ownedItems?: string[]; // Danh sách ID món thời trang đã mua bằng tiền game
}

export interface PlayerState {
  role: CharacterRole;
  displayName: string;
  online: boolean;
  wallet: number; // Ví riêng (VNĐ)
  energy: number; // 0..100 (tự hồi 1 điểm / 1 phút)
  maxEnergy: number;
  nextEnergyAt: number; // Server timestamp lần hồi +1⚡ kế tiếp (0 nếu đã đầy)
  dailyRegularJobsDone: number; // Thống kê số ca thường đã làm hôm nay (không giới hạn lượt, chỉ tốn năng lượng!)
  dailyMysteryJobsDone: number; // Tối đa 2/ngày
  mysteryJobsUnlocked: number; // 0..2 mở khóa nhờ Hĩm Xí
  dailyCompletedJobIds: string[]; // Danh sách jobId đã làm ca thường hôm nay
  dailyRestCount: number; // Số lần nghỉ ngơi +25⚡ hôm nay (tối đa 2/ngày)
  pos: Position;
  facing: 'left' | 'right';
  mood: 'happy' | 'working' | 'love' | 'tired';
  injured: boolean; // Bị thương khi va chạm > 35% ở màn chơi -> cần đi bác sĩ
  injuryHealCost: number;
  outfit: AvatarOutfit;
  lastActiveAt: number;
}

export type PetHealthStatus = 'healthy' | 'stressed' | 'anorexia' | 'sick';

export type PetAccessoryId = 'none' | 'bell' | 'scarf' | 'bow' | 'crown' | 'noel' | 'tet_aodai';

export interface PetState {
  id: PetId;
  name: string;
  breed:
    | 'corgi'
    | 'black_teacup_poodle'
    | 'himalayan_british_longhair'
    | 'black_grey_persian';
  hunger: number; // 0..100 (Đồ ăn)
  fun: number; // 0..100 (Đồ chơi)
  hygiene: number; // 0..100 (Spa)
  socialBond: number; // 0..100 (Chơi cùng cả 2 người -> giảm dần trong 42 tiếng; <= 35% dễ Stress/Chán ăn/Ốm)
  healthStatus: PetHealthStatus;
  sickCount: number; // Số lần từng ốm -> phí bác sĩ = round(300000 * 1.5^sickCount)
  nextVetCost: number; // Chi phí chữa bệnh hiện tại trừ vào Quỹ chung
  playInviteBy: CharacterRole | null; // Nếu 1 người vừa gọi chơi cùng, chờ người kia bấm xác nhận
  playInviteExpiresAt: number;
  accessory: PetAccessoryId; // Phụ kiện thời trang đồng bộ Cloud Save
  pos: Position;
  facing: 'left' | 'right';
  action: 'idle' | 'walk' | 'happy' | 'sleep' | 'zoomies' | 'play_yarn' | 'mischief';
  lastUpdatedAt: number;
}

export interface MarketHolding {
  itemId: string;
  ownerRole: CharacterRole;
  quantity: number;
  avgBuyPrice: number; // Giá mua trung bình để tính Lời / Lỗ (Unrealized PnL)
  boughtAt: number;
}

export interface BusinessState {
  id: string;
  businessType: string;
  level: number;
  accumulatedIncome: number;
  lastCollectedAt: number;
  protectedByHim: boolean;
}

export interface FurniturePlacement {
  id: string;
  furnitureId: string;
  skinId?: string; // Ngoại trang của món đồ (mặc định 'default')
  x: number;
  y: number;
  scale?: number; // 0.8 | 1 | 1.25
  flipX?: boolean;
  pinned?: boolean; // Ghim cố định vị trí để quẹt ngang không kéo nhầm
}

export interface ChatMessage {
  id: string;
  senderRole: CharacterRole | 'system';
  senderName: string;
  text: string;
  type: 'chat' | 'heart' | 'system' | 'fund';
  createdAt: number;
}

export interface LuckyEventState {
  id: string;
  title: string;
  description: string;
  category: 'investment' | 'business' | 'lottery' | 'mystery_job';
  multiplier?: number;
  rewardAmount?: number;
  claimed: boolean;
  createdAt: number;
}

export type MainShopModel = 'flower_shop' | 'grocery_shop';

export interface ShopInventoryItem {
  itemId: string;
  shopModel: MainShopModel;
  quantity: number;
  avgCost: number;
  currentMarketPrice: number; // Giá thị trường biến động hiện tại (có thể < avgCost gây lỗ!)
  priceTrend: 'up' | 'down' | 'flat';
  freshness: number; // 0..100% (giảm dần nếu ôm hàng quá lâu -> cần cân đối nhập hoặc cắt lỗ!)
  updatedAt: number;
}

export interface ShopCustomerState {
  customerId: string;
  name: string;
  persona: string;
  avatarSeed: number;
  loyaltyPoints: number; // Điểm thân thiết
  loyaltyLevel: number; // 1..5 (cấp càng cao càng ghé thường xuyên & tip cao)
  perfectStreak: number; // Số lần Perfect liên tiếp (lần 2+ kích hoạt x2 Perfect!)
  visits: number;
}

export interface FarmPlotState {
  plotIndex: number; // 0..11
  cropId: string | null; // null = đất trống
  plantedAt: number;
  readyAt: number;
}

export interface FarmAnimalState {
  animalType: 'chicken' | 'cow' | 'sheep';
  owned: boolean;
  fedAt: number; // 0 = đang đói, cần cho ăn
  readyAt: number; // >0 = đang sản xuất / sẵn sàng thu hoạch
}

export interface FarmBarnItem {
  produceId: string;
  quantity: number;
  avgCost: number;
}

export type RenovationSlotId = 'wall' | 'floor' | 'curtain' | 'sofa' | 'rug_table' | 'pet_bed';

export interface SavedRoomLayout {
  name: string;
  styles: Partial<Record<RenovationSlotId, string>>;
  furniture: { furnitureId: string; x: number; y: number; scale?: number; flipX?: boolean }[];
}

export interface RoomRenovationState {
  styles: Partial<Record<RenovationSlotId, string>>;
  ownedStyles: string[]; // dạng "sofa:pink", "wall:mint"...
  livingChestClaimed: boolean;
  savedLayouts?: Record<string, SavedRoomLayout>; // 'slot1' | 'slot2' | 'slot3'
}

export interface DailyQuestItemState {
  id: string;
  title: string;
  emoji: string;
  targetRole: 'male' | 'female' | 'both';
  progress: number;
  target: number;
  rewardCash: number;
  rewardXp: number;
  activityPoints: number;
  claimed: boolean;
}

export interface DailyQuestsState {
  dateKey: string;
  streakDays: number;
  checkedInToday: boolean;
  activityPoints: number; // 0..100
  claimedChests: number[]; // [40, 80, 100]
  quests: DailyQuestItemState[];
}

export type UpgradeId = 'energy' | 'farm_soil' | 'shop_display' | 'kitchen_craft' | 'pet_comfort';

export interface TruckOrderState {
  id: string;
  title: string;
  requirements: { produceId: string; qty: number }[];
  rewardCash: number;
  rewardXp: number;
}

export interface CoupleLevelState {
  level: number;
  xp: number;
  nextLevelXp: number;
  claimedLevels: number[];
}

export interface RoomState {
  code: string;
  houseName: string;
  sharedFund: number; // Quỹ chung mua nhà / cửa hàng / nuôi Hĩm Xí
  houseLevel: number;
  renovation: RoomRenovationState;
  activeFurnitureSets: string[]; // Các Bộ Nội Thất Theo Set đang kích hoạt buff thực tế!
  coupleLevel: CoupleLevelState; // Hệ thống Level thu thập tài nguyên & mở khóa tính năng
  dailyQuests: DailyQuestsState; // Nhánh 03: Nhiệm vụ Daily + Rương Năng Động + Streak
  upgrades: Record<UpgradeId, number>; // Nhánh 04: 5 trụ cột nâng cấp Lv.1..5
  farmTruckOrder: TruckOrderState | null; // Nhánh 02: Đơn hàng giao sỉ Hay Day
  farmRateHistory: Record<string, number[]>; // Nhánh 02: Lịch sử 5 phiên giá nông sản
  mainShopModel: MainShopModel | null; // Mô hình kinh doanh chính: Bán Hoa hoặc Bán Tạp Hóa
  shopInventory: ShopInventoryItem[]; // Kho hàng đã nhập về để bán (kèm giá thị trường & độ tươi)
  shopCustomers: ShopCustomerState[]; // Sổ Khách Quen & Độ Thân Thiết
  shopMarketPrices: Record<string, { price: number; trend: 'up' | 'down' | 'flat' }>;
  farmPlotCount: number; // Số ô đất nông trại đã mở (6 -> 9 -> 12)
  farmPlots: FarmPlotState[];
  farmAnimals: FarmAnimalState[];
  farmBarn: FarmBarnItem[];
  farmMarketRates: Record<string, { price: number; ratePct: number; trend: 'up' | 'down' | 'flat' }>;
  antiTheftRate: number; // 0..95% hiệu quả chống trộm từ đàn thú cưng
  luckScore: number; // 0..100% chỉ số may mắn tổng hợp từ Hĩm, Xí, Sâu & Tẹt
  fourPetsBonusActive?: boolean; // Buff "Tứ Quý Đủ Đầy" khi cả 4 bé đều khỏe & vui > 70%
  nextLuckyEventAt: number; // Server timestamp (chu kỳ 12 giờ)
  serverTime: number;
  players: {
    male: PlayerState;
    female: PlayerState;
  };
  pets: {
    him: PetState;
    xi: PetState;
    sau: PetState;
    tet: PetState;
  };
  holdings: MarketHolding[];
  businesses: BusinessState[];
  furniture: FurniturePlacement[];
  recentMessages: ChatMessage[];
  activeLuckyEvent: LuckyEventState | null;
  coopProgress?: CoopProgressEntry[];
}

export type CoopCoupleChoiceId = 'shared_fund' | 'gift_partner' | 'pet_treat';

export interface CoopProgressEntry {
  chapterId: number;
  completed: boolean;
  bestStars: number; // 0..3
  secretMaleDone: boolean;
  secretFemaleDone: boolean;
  lastRewardDate: string; // YYYY-MM-DD (UTC+7) giới hạn nhận thưởng lớn mỗi ngày
  completions: number;
}

export interface CoopPlayerSyncState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 'left' | 'right';
  grounded: boolean;
  carryingKey: boolean;
  dizzyUntil: number;
  atGoal: boolean;
  secretFound: boolean;
  pushPulse: number;
}

export interface CoopWorldSyncState {
  chapterId: number;
  boxes: { id: string; x: number; y: number }[];
  crossStates: Record<string, boolean>; // Trạng thái vật thể Biến Hình Chéo (Gối hơi <-> Nấm bật, Cần gạt <-> Cầu)
  keyHolder: CharacterRole | null;
  keyPos: { x: number; y: number };
  codeProgress: number; // 0..3 cho Chương 4 mật mã
  starsCollected: string[];
  checkpointX: number;
  checkpointY: number;
}

export interface CoopPingEvent {
  id: string;
  fromRole: CharacterRole;
  emoji: string;
  label: string;
  x: number;
  y: number;
  createdAt: number;
}

export interface CoopLobbyState {
  chapterId: number;
  ready: { male: boolean; female: boolean };
  started: boolean;
  choices: { male?: CoopCoupleChoiceId; female?: CoopCoupleChoiceId };
}

export interface JoinRoomPayload {
  roomCode: string;
  role: CharacterRole;
  displayName?: string;
}

export interface CreateRoomPayload {
  houseName?: string;
  role: CharacterRole;
  displayName?: string;
}

export interface HeartBurstEvent {
  id: string;
  fromRole: CharacterRole;
  x: number;
  y: number;
}

export interface PetActionAnimationEvent {
  id: string;
  petId: PetId;
  actionType: 'eat' | 'drink';
  byRole: CharacterRole;
  itemEmoji: string;
  speech: string;
}

export interface ActiveJobStartResponse {
  ok: boolean;
  error?: string;
  sessionId?: string;
  jobId?: string;
  isMystery?: boolean;
  isPractice?: boolean;
  multiplier?: number;
  kpiTarget?: number;
  durationSeconds?: number;
  baseSalary?: number;
}

export interface JobCompleteResponse {
  ok: boolean;
  error?: string;
  kpiReached?: boolean;
  injured?: boolean;
  hitRate?: number;
  earned?: number;
  tip?: number;
  penalty?: number; // Phạt = 2 lần mức lương nhiệm vụ khi không hoàn thành!
  multiplier?: number;
  message?: string;
}
