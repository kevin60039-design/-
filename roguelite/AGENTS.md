# Mistwood Tales — mandatory animation rules

## Non-negotiable art pipeline / 全角色逐幀原畫

- Every visible character action must use independently drawn complete-character cels, including the character's held weapons, hair, clothing, hands and feet. This applies to all four player weapons (小狐狸、夜鳴、緋月大太刀、星影飛鏢), NPCs, enemies, bosses and summoned characters.
- 禁止關節拆裝、分件圖層旋轉、骨架綁定、IK、網格變形、局部拉伸、光流補幀、動態拼接，亦禁止先以這些技術生成再烘焙成完整圖集。A flattened rig-generated sprite is NOT original frame-by-frame art.
- Each new pose is drawn as a complete illustration. Runtime may select an authored cel, mirror the complete illustration, uniformly size it, and place it at the actor's world coordinates. Gameplay position interpolation, camera effects, and independent non-character VFX do not create character poses. Do not simulate breathing, blinking, hair, limb or held-weapon motion by transforming partial sprites or by oscillating a still illustration.
- Four running cycles must eventually have 24 independently drawn, distinct cels each; natural contact, passing, lift and flight poses, correct foot alternation, no duplicated transition frame, consistent weapon grip and seamless last-to-first transition. At present V9.0 uses temporary 8-cel originals, NOT completed 24-cel cycles. Do not relabel, duplicate or interpolate these to claim completion.
- Preserve established action choreography, hit timing, movement speed, character identity, weapon design, proportions, canvas/foot anchors and gameplay mechanics. Create full-cel idle breathing and small gestures, jump/double jump, landing, slide, hurt, three basic attacks, each unique skill and ultimate; cover enemy and NPC actions as well. A missing sequence must be explicitly listed as incomplete rather than generated using prohibited techniques.
- Before integrating any new atlas, check source provenance (complete drawings, no rig intermediates), frame uniqueness and ordering, consistent body/weapon silhouettes and scale, clean alpha, contact and flight anchors, seamless looping at game speed, and alignment with existing skill events. Provide actual animation previews and in-game verification; never claim completion or deployment without evidence.
- The active entry is v59.html as of V9.0. Old builds are historical archives, not acceptable sources of joint-driven animation. Never reactivate run-v87.webp or the V8.8 synthetic idle approach. Do not delete historical files referenced by older builds without checking dependencies.

## Character identity lock / 全動作角色構圖一致（2026-12-16）

- 每個角色必須有唯一核准的完整戰鬥原畫 model sheet。四把武器共用主角的臉、髮型、頭身比、身形、服裝剪裁、配件位置、鞋靴及基本配色；只有既定武器、專屬配件及動作可不同。敵人／NPC 各自使用其核准設定，不得套成主角。
- 同一角色的待機、跑步、跳躍、滑鏟、落地、受擊、普攻三段、技能、奧義及收招，必須以相同正交視角、角色世界尺度與足底錨點繪製。站姿的頭頂、肩線、腰線、膝線及足底須對照同一基準；蹲伏、騰空、透視及衣物擺動須由完整作畫自然表現。不得對每格 alpha 外框各自縮放或置中，不得讓武器長度、動作伸展或特效決定人體大小。
- 最高優先：星影飛鏢第二段（左手下往上投擲）與第三段（右腳支點、旋身、左手重擲）必須使用完全同一角色設定、衣服與尺度；第一段、第二段尾格及第三段首／尾格亦須並排比對，保留既定動作和出手時序。第三段不得因獨立圖集而變成另一個服裝或角色。需要修正時重畫整張，不得切割、更換局部衣服或以縮放冒充修正。
- 每一組新圖集交付時需提供基準站姿、等尺度逐格接觸表、原速連續預覽、跨動作切換預覽；先不加特效檢查，再驗證遊戲內特效與命中。逐項記錄角色識別、服裝、人體比例、畫布、腳底與接觸點、幀數／時序、原畫來源。任何一項未驗收均標記待重繪／待確認；不可稱為統一完成。
- 此規格不授權修改既有技能動作、判定、傷害、移動物理或攻擊節奏，也不授權用通用姿勢覆蓋缺少的專屬動作。
