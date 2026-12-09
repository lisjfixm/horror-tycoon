import React from 'react';
import { computeBrandStarRating } from '../game/simulation';
import type { GameState } from '../game/types';
import {
  computeEmpireValuation,
  createInitialV3State,
  CULTURAL_GRANTS,
  LORE_CHAPTERS,
  SCENT_PROFILES,
  type DynamicPricingMode,
  type ScentProfileId,
  type WaiverMode,
} from '../game/v3Systems';

interface V3HubPanelProps {
  state: GameState;
  onSetDynamicPricing: (mode: DynamicPricingMode) => void;
  onSetWaiverMode: (mode: WaiverMode) => void;
  onSetScent: (scent: ScentProfileId) => void;
  onToggleStaffBonus: () => void;
  onToggleContrast: () => void;
  onBuyOneTime: (f: 'vip_fastpass' | 'shuttle_bus' | 'street_photo' | 'pr_office' | 'subscription_box') => void;
  onUpgradeTier: (t: 'photo_studio' | 'breakroom' | 'costume' | 'street_partner') => void;
  onDeposit: (amt: number) => void;
  onWithdraw: (amt: number) => void;
  onClaimGrant: (grantId: string) => void;
  onEnterAward: () => void;
  onTrainAllStaff: () => void;
}

export function V3HubPanel({
  state,
  onSetDynamicPricing,
  onSetWaiverMode,
  onSetScent,
  onToggleStaffBonus,
  onToggleContrast,
  onBuyOneTime,
  onUpgradeTier,
  onDeposit,
  onWithdraw,
  onClaimGrant,
  onEnterAward,
  onTrainAllStaff,
}: V3HubPanelProps) {
  const v3 = state.v3 ?? createInitialV3State();
  const brand = computeBrandStarRating(state);
  const valuation = computeEmpireValuation(state);

  return (
    <div className="space-y-6">
      {/* Row 0: Empire Valuation, Urban Legend Heat, Staff Morale & Awards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-3 rounded border border-[#244238] bg-[#0f1c18]">
          <div className="text-[11px] text-[#8ba59b]">驚魂帝國總估值</div>
          <div className="text-base font-bold font-mono-nums text-[#f59e0b] mt-0.5">
            ${valuation.toLocaleString()}
          </div>
        </div>
        <div className="p-3 rounded border border-[#244238] bg-[#0f1c18]">
          <div className="text-[11px] text-[#8ba59b]">都市傳說熱度</div>
          <div className="text-base font-bold font-mono-nums text-[#f87171] mt-0.5">
            {v3.urbanLegendHeat}/100 {v3.urbanLegendHeat >= 75 ? '(+15%)' : ''}
          </div>
        </div>
        <div className="p-3 rounded border border-[#244238] bg-[#0f1c18]">
          <div className="text-[11px] text-[#8ba59b]">團隊士氣指數</div>
          <div className="text-base font-bold font-mono-nums text-[#34d399] mt-0.5">
            {v3.staffMorale}/100
          </div>
        </div>
        <div className="p-3 rounded border border-[#244238] bg-[#0f1c18]">
          <div className="text-[11px] text-[#8ba59b]">年度金嚇獎座</div>
          <div className="text-base font-bold font-mono-nums text-[#7dd3fc] mt-0.5">
            {v3.annualAwardCount} 座
          </div>
        </div>
      </div>

      {/* Row 1: Treasury Compound Account & Annual Golden Scare Award */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded border border-[#22342e] bg-[#101816] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#eef5f2]">企業現金定存專戶（3% 複利）</h3>
            <span className="text-xs font-mono-nums text-[#f59e0b]">
              餘額 ${v3.treasuryDeposit.toLocaleString()}
            </span>
          </div>
          <p className="text-[11px] text-[#8ba59b]">
            閒置現金存入專戶，每場結算自動滾存 3% 複利利息（單場上限 +$450）。
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={state.cash < 1000}
              onClick={() => onDeposit(1000)}
              className="hud-btn-press flex-1 py-1.5 rounded text-xs font-semibold font-mono-nums bg-[#1f3a31] hover:bg-[#2a4e42] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#6ee7b7]"
            >
              存入 $1,000
            </button>
            <button
              type="button"
              disabled={v3.treasuryDeposit < 1000}
              onClick={() => onWithdraw(1000)}
              className="hud-btn-press flex-1 py-1.5 rounded text-xs font-semibold font-mono-nums bg-[#241e12] hover:bg-[#332a18] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#fbbf24]"
            >
              提領 $1,000
            </button>
          </div>
        </div>

        <div className="p-4 rounded border border-[#4a3b1f] bg-[#17130c] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#eef5f2]">年度密室「金嚇獎」評選賽</h3>
            <span className="text-[11px] font-mono-nums text-[#fbbf24]">獎金 $3,000 · 口碑 +8</span>
          </div>
          <p className="text-[11px] text-[#8ba59b]">
            報名費 $500（每 10 場限報名一次）。品牌評分達 55 且口碑 65 以上即勇奪年度金獎。
          </p>
          <button
            type="button"
            disabled={state.cash < 500 || (v3.lastAwardSession > 0 && state.sessionCount - v3.lastAwardSession < 10)}
            onClick={onEnterAward}
            className="hud-btn-press w-full py-1.5 rounded text-xs font-semibold font-mono-nums bg-[#f59e0b] hover:bg-[#fbbf24] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#07110e]"
          >
            報名角逐年度金嚇獎 ($500)
          </button>
        </div>
      </div>

      {/* Row 2: Government Cultural Grants */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-[#eef5f2]">政府文創與夜間觀光補助金（免償還）</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {CULTURAL_GRANTS.map((g) => {
            const claimed = (v3.grantClaimedIds ?? []).includes(g.id);
            const eligible = brand.stars >= g.requiredStars;
            return (
              <div
                key={g.id}
                className={`p-3.5 rounded border flex flex-col justify-between gap-2 ${
                  claimed ? 'border-[#255243] bg-[#0f1f19]' : 'border-[#20302b] bg-[#101816]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between text-xs gap-2">
                    <span className="font-semibold text-[#eef5f2] min-w-0 truncate">{g.title}</span>
                    <span className="font-mono-nums text-[#f59e0b] shrink-0">+${g.amount.toLocaleString()}</span>
                  </div>
                  <p className="text-[10px] text-[#8ba59b] mt-1">{g.description}</p>
                </div>
                <button
                  type="button"
                  disabled={claimed || !eligible}
                  onClick={() => onClaimGrant(g.id)}
                  className={`hud-btn-press w-full py-1 rounded text-[11px] font-semibold font-mono-nums ${
                    claimed
                      ? 'bg-[#162b23] text-[#34d399]'
                      : eligible
                        ? 'bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e]'
                        : 'bg-[#17221e] text-[#5e746c] border border-[#22342e]'
                  }`}
                >
                  {claimed ? '已核撥領取' : eligible ? '立即申領' : `需品牌 ${g.requiredStars} 星`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Row 3: Dynamic Pricing, Waiver, Scent & Staff Welfare Toggles */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded border border-[#22342e] bg-[#101816] space-y-3">
          <h3 className="text-sm font-semibold text-[#eef5f2]">營運策略與香氛沉浸設定</h3>
          <div className="space-y-2">
            <div className="text-[11px] text-[#8ba59b]">動態票價策略</div>
            <div
              role="radiogroup"
              aria-label="動態票價策略"
              className="grid grid-cols-3 gap-1.5"
            >
              {(
                [
                  { id: 'flat', label: '均一標準' },
                  { id: 'peak_surge', label: '午夜加價 +18%' },
                  { id: 'early_discount', label: '早鳥優惠 +滿意' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  role="radio"
                  aria-checked={v3.dynamicPricingMode === m.id}
                  onClick={() => onSetDynamicPricing(m.id)}
                  className={`hud-btn-press py-1.5 px-2 rounded text-[11px] border ${
                    v3.dynamicPricingMode === m.id
                      ? 'bg-[#214237] text-[#6ee7b7] border-[#34d399]/70 font-semibold'
                      : 'bg-[#0c1412] text-[#8ba59b] border-[#1f302a]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] text-[#8ba59b]">場內嗅覺香氛系統</div>
            <div
              role="radiogroup"
              aria-label="場內嗅覺香氛系統"
              className="grid grid-cols-2 gap-1.5"
            >
              {SCENT_PROFILES.map((sp) => (
                <button
                  key={sp.id}
                  type="button"
                  role="radio"
                  aria-checked={v3.scentProfile === sp.id}
                  onClick={() => onSetScent(sp.id)}
                  title={sp.desc}
                  className={`hud-btn-press py-1.5 px-2 rounded text-[11px] border ${
                    v3.scentProfile === sp.id
                      ? 'bg-[#214237] text-[#6ee7b7] border-[#34d399]/70 font-semibold'
                      : 'bg-[#0c1412] text-[#8ba59b] border-[#1f302a]'
                  }`}
                >
                  {sp.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 rounded border border-[#22342e] bg-[#101816] space-y-2.5">
          <h3 className="text-sm font-semibold text-[#eef5f2]">團隊激勵、切結分級與介面設定</h3>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={v3.waiverMode === 'strict_waiver'}
              onClick={() => onSetWaiverMode(v3.waiverMode === 'standard' ? 'strict_waiver' : 'standard')}
              className={`hud-btn-press py-2 px-2.5 rounded text-xs border ${
                v3.waiverMode === 'strict_waiver'
                  ? 'bg-[#2a1c14] text-[#fbbf24] border-[#c26d2d]/70 font-semibold'
                  : 'bg-[#0c1412] text-[#8ba59b] border-[#1f302a]'
              }`}
            >
              {v3.waiverMode === 'strict_waiver' ? '極限切結書：已啟用' : '入館切結：標準版'}
            </button>
            <button
              type="button"
              aria-pressed={v3.staffBonusActive}
              onClick={onToggleStaffBonus}
              className={`hud-btn-press py-2 px-2.5 rounded text-xs border ${
                v3.staffBonusActive
                  ? 'bg-[#214237] text-[#6ee7b7] border-[#34d399]/70 font-semibold'
                  : 'bg-[#0c1412] text-[#8ba59b] border-[#1f302a]'
              }`}
            >
              {v3.staffBonusActive ? '績效獎金：發放中' : '績效獎金：關閉'}
            </button>
            <button
              type="button"
              onClick={onTrainAllStaff}
              className="hud-btn-press py-2 px-2.5 rounded text-xs bg-[#1a2e27] hover:bg-[#244036] text-[#6ee7b7] border border-[#2a4a3f]"
            >
              全體員工一鍵培訓
            </button>
            <button
              type="button"
              aria-pressed={v3.hudContrastMode === 'high_contrast'}
              onClick={onToggleContrast}
              className={`hud-btn-press py-2 px-2.5 rounded text-xs border ${
                v3.hudContrastMode === 'high_contrast'
                  ? 'bg-[#21384a] text-[#7dd3fc] border-[#38bdf8]/70 font-semibold'
                  : 'bg-[#0c1412] text-[#8ba59b] border-[#1f302a]'
              }`}
            >
              {v3.hudContrastMode === 'high_contrast' ? '高對比監控：開啟' : '監控對比：標準'}
            </button>
          </div>
        </div>
      </div>

      {/* Row 4: 4 Tiered Facility Upgrades (Lv.0..3) */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-[#eef5f2]">周邊設施與外部商圈進階升級（Lv.0–3）</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {(
            [
              { key: 'photo_studio', name: '出口驚魂攝影棚', lv: v3.photoStudioLevel, cost: 460 + v3.photoStudioLevel * 340, sub: '數位寫真額外營收' },
              { key: 'breakroom', name: '員工專屬休息室', lv: v3.breakroomLevel, cost: 420 + v3.breakroomLevel * 320, sub: '加速輪休體力與士氣' },
              { key: 'costume', name: '特效妝與道具服庫', lv: v3.costumeLevel, cost: 500 + v3.costumeLevel * 380, sub: '每級滿意度 +2' },
              { key: 'street_partner', name: '門外夜市攤販聯名', lv: v3.streetPartnerLevel, cost: 480 + v3.streetPartnerLevel * 350, sub: '每級異業分潤 +$75/場' },
            ] as const
          ).map((item) => (
            <div key={item.key} className="p-3.5 rounded border border-[#20302b] bg-[#101816] space-y-2">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="font-semibold text-[#eef5f2] min-w-0 truncate">{item.name}</span>
                <span className="font-mono-nums text-[#6ee7b7] shrink-0">Lv.{item.lv}/3</span>
              </div>
              <div className="text-[10px] text-[#8ba59b]">{item.sub}</div>
              <button
                type="button"
                disabled={item.lv >= 3 || state.cash < item.cost}
                onClick={() => onUpgradeTier(item.key)}
                className="hud-btn-press w-full py-1 rounded text-[11px] font-semibold font-mono-nums bg-[#1f3a31] hover:bg-[#2a4e42] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#6ee7b7]"
              >
                {item.lv >= 3 ? '已達滿級' : `升級 $${item.cost}`}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Row 5: 5 One-Time Commercial & Streetfront Expansions */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-[#eef5f2]">高階商務與門外街區設施（含 3D 門外具象化）</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(
            [
              { id: 'vip_fastpass', name: 'VIP 快速通關道', cost: 880, owned: v3.vipFastPassOwned, desc: '依品牌星級每場額外帶來 VIP 加值收益' },
              { id: 'shuttle_bus', name: '捷運夜間接駁專車', cost: 1150, owned: v3.shuttleBusOwned, desc: '正門外立起 3D 接駁站牌，穩定夜間客流' },
              { id: 'street_photo', name: '門外網紅打卡背板', cost: 640, owned: v3.streetPhotoSpotOwned, desc: '正門人行道增設 3D 發光打卡牆，每場 +2 常客與熱度' },
              { id: 'pr_office', name: '媒體公關危機室', cost: 920, owned: v3.prOfficeOwned, desc: '減免強制停工與負面事件的口碑損失 60%' },
              { id: 'subscription_box', name: '品牌解謎訂閱盒', cost: 1300, owned: v3.subscriptionBoxOwned, desc: '每 4 場依常客會員數發放定期訂閱大額收益' },
            ] as const
          ).map((f) => (
            <div
              key={f.id}
              className={`p-3.5 rounded border flex flex-col justify-between gap-2 ${
                f.owned ? 'border-[#255243] bg-[#0f1f19]' : 'border-[#20302b] bg-[#101816]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-semibold text-[#eef5f2] min-w-0 truncate">{f.name}</span>
                  <span className="font-mono-nums text-[#f59e0b] shrink-0">{f.owned ? '已啟用' : `$${f.cost}`}</span>
                </div>
                <p className="text-[10px] text-[#8ba59b] mt-1">{f.desc}</p>
              </div>
              <button
                type="button"
                disabled={f.owned || state.cash < f.cost}
                onClick={() => onBuyOneTime(f.id)}
                className="hud-btn-press w-full py-1 rounded text-[11px] font-semibold font-mono-nums bg-[#1f3a31] hover:bg-[#2a4e42] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#6ee7b7]"
              >
                {f.owned ? '運作中' : '立即建置'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Row 6: Lore Chapters Collection */}
      <div className="space-y-2.5">
        <h3 className="text-sm font-semibold text-[#eef5f2]">
          封院秘辛故事檔案館（已解鎖 {LORE_CHAPTERS.filter((c) => c.check(state)).length} / {LORE_CHAPTERS.length} · 每章永久滿意 +1）
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
          {LORE_CHAPTERS.map((ch) => {
            const open = ch.check(state);
            return (
              <div
                key={ch.id}
                className={`p-3 rounded border space-y-1 ${
                  open ? 'border-[#2a4a3f] bg-[#0f1d18]' : 'border-[#1d2b26] bg-[#0c1210] opacity-75'
                }`}
              >
                <div className="text-xs font-semibold text-[#eef5f2]">{ch.title}</div>
                <p className="text-[11px] leading-relaxed text-[#8ba59b]">
                  {open ? ch.excerpt : `未解鎖：${ch.unlockHint}`}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
