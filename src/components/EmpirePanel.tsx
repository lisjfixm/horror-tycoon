import React from 'react';
import { IconChart, IconKey } from './Icons';
import {
  LOAN_OFFERS,
  MERCH_CATALOG,
  SCARE_SCRIPTS,
  SEASONAL_THEMES,
  TECH_RESEARCH_CATALOG,
  WEATHER_CATALOG,
} from '../game/catalog';
import { computeBrandStarRating, computePowerLoad, getNextFranchiseCost } from '../game/simulation';
import type {
  FestivalId,
  GameState,
  InsurancePlanId,
  ScareScriptModeId,
  SeasonalThemeId,
} from '../game/types';

interface EmpirePanelProps {
  state: GameState;
  onUpgradePower: () => void;
  onBuyGenerator: () => void;
  onBuySafetyStation: () => void;
  onUpgradeSecurity: () => void;
  onTakeLoan: (offerId: string) => void;
  onRepayLoanEarly: () => void;
  onSelectSeasonalTheme: (themeId: SeasonalThemeId) => void;
  onResearchMerch: (merchId: string) => void;
  onSelectScareScript: (scriptId: ScareScriptModeId) => void;
  onResearchTech: (techId: string) => void;
  onUpgradeSignboard: () => void;
  onBuyCurbsideService: () => void;
  onBuyMembership: () => void;
  onSelectInsurance: (plan: InsurancePlanId) => void;
  onLaunchFestival: (festivalId: FestivalId) => void;
  onOpenFranchise: () => void;
  onUnlockAll?: () => void;
}

export function EmpirePanel({
  state,
  onUpgradePower,
  onBuyGenerator,
  onBuySafetyStation,
  onUpgradeSecurity,
  onTakeLoan,
  onRepayLoanEarly,
  onSelectSeasonalTheme,
  onResearchMerch,
  onSelectScareScript,
  onResearchTech,
  onUpgradeSignboard,
  onBuyCurbsideService,
  onBuyMembership,
  onSelectInsurance,
  onLaunchFestival,
  onOpenFranchise,
  onUnlockAll,
}: EmpirePanelProps) {
  const power = computePowerLoad(state);
  const brand = computeBrandStarRating(state);
  const weather = WEATHER_CATALOG.find((w) => w.id === (state.weather ?? 'clear')) ?? WEATHER_CATALOG[0];
  const powerUpgradeCost = 550 + (state.powerGrid?.upgradeLevel ?? 0) * 450;
  const securityCost = 480 + (state.securityLevel ?? 0) * 380;
  const signboardCost = 420 + (state.signboardLevel ?? 0) * 360;
  const nextFranchiseCost = getNextFranchiseCost(state.franchiseCount ?? 0);

  return (
    <div className="space-y-6">
      {onUnlockAll && (
        <div className="p-4 rounded border border-[#3a2f4a] bg-[#15101f] flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="text-sm font-semibold text-[#eef5f2]">除錯／一鍵開放</div>
            <div className="text-xs text-[#a99bbf] mt-0.5">
              一次性解鎖全部場館、擴館、道具、VIP 聯票與擴展翼等可解鎖內容；不變動現金、口碑與經營數值。
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (window.confirm('確定要一鍵解鎖全部可解鎖內容？此操作會寫入存檔。')) onUnlockAll();
            }}
            className="hud-btn-press inline-flex items-center gap-1.5 px-4 py-2 rounded text-xs font-semibold bg-[#8b5cf6] hover:bg-[#a78bfa] text-[#0b0714] whitespace-nowrap"
          >
            <IconKey className="w-3.5 h-3.5" />
            全部解鎖
          </button>
        </div>
      )}
      {/* v2.5 Out-of-City Franchise Expansion (Endgame Passive Royalties) */}
      <div className="p-4 rounded border border-[#2a4a3f] bg-[#0e1c17] flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="text-sm font-semibold text-[#eef5f2]">
            外縣市空間折疊特許加盟分店（已開幕 <span className="font-mono-nums">{state.franchiseCount ?? 0}</span> 間）
          </div>
          <div className="text-xs text-[#8ba59b] mt-0.5">
            每間分店每場穩定匯入權利金 +$280（目前每場 +$<span className="font-mono-nums">{(state.franchiseCount ?? 0) * 280}</span>）· 門檻：品牌 4 星且口碑 82
          </div>
        </div>
        <button
          type="button"
          disabled={brand.stars < 4 || state.reputation < 82 || state.cash < nextFranchiseCost}
          onClick={onOpenFranchise}
          className="hud-btn-press px-4 py-2 rounded text-xs font-semibold font-mono-nums bg-[#34d399] hover:bg-[#4adeaa] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#07110e] whitespace-nowrap"
        >
          開設新分店 (${nextFranchiseCost.toLocaleString()})
        </button>
      </div>

      {/* v2.4 Special Brand Festivals & Co-Op Events */}
      <div className="p-4 rounded border border-[#4a3b1f] bg-[#17130c] space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-[#eef5f2]">大型品牌主題活動發起</h3>
          <span className="text-[11px] font-mono-nums text-[#fbbf24]">
            {(state.festivalCooldown ?? 0) > 0
              ? `籌備冷卻中（尚餘 ${state.festivalCooldown} 場）`
              : '可立即發起'}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="p-3 rounded border border-[#2f2718] bg-[#100e09] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#eef5f2]">都市傳說午夜首映會</div>
              <div className="text-[11px] text-[#8ba59b] mt-0.5">
                口碑 +8 · 常客會員 +12 · 觸發城外血月打卡潮
              </div>
            </div>
            <button
              type="button"
              disabled={(state.festivalCooldown ?? 0) > 0 || state.cash < 900}
              onClick={() => onLaunchFestival('urban_premiere')}
              className="hud-btn-press px-3 py-1.5 rounded text-xs font-semibold font-mono-nums bg-[#f59e0b] hover:bg-[#fbbf24] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#07110e] whitespace-nowrap"
            >
              籌辦 $900
            </button>
          </div>
          <div className="p-3 rounded border border-[#2f2718] bg-[#100e09] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-[#eef5f2]">高校密室聯賽包場</div>
              <div className="text-[11px] text-[#8ba59b] mt-0.5">
                投入 $600 立即獲贊助 $1,450（淨賺 +$850）· 口碑 +4
              </div>
            </div>
            <button
              type="button"
              disabled={(state.festivalCooldown ?? 0) > 0 || state.cash < 600}
              onClick={() => onLaunchFestival('campus_cup')}
              className="hud-btn-press px-3 py-1.5 rounded text-xs font-semibold font-mono-nums bg-[#34d399] hover:bg-[#4adeaa] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#07110e] whitespace-nowrap"
            >
              籌辦 $600
            </button>
          </div>
        </div>
      </div>

      {/* v2.2 Streetfront Neon Signboard & Curbside Weather Welcome Service */}
      <div className="p-4 rounded border border-[#244238] bg-[#0f1c18] grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#eef5f2]">
              臨街窄門面霓虹招牌（Lv.<span className="font-mono-nums">{state.signboardLevel ?? 0}</span> / 3）
            </div>
            <div className="text-[11px] text-[#8ba59b] mt-0.5">
              即時強化門外 3D 招牌光效與路過散客轉化率（每級門票收益 +6%）
            </div>
          </div>
          <button
            type="button"
            disabled={(state.signboardLevel ?? 0) >= 3 || state.cash < signboardCost}
            onClick={onUpgradeSignboard}
            className="hud-btn-press px-3 py-1.5 rounded text-xs font-semibold font-mono-nums bg-[#1f3a31] hover:bg-[#2a4e42] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#6ee7b7] whitespace-nowrap"
          >
            {(state.signboardLevel ?? 0) >= 3 ? '已滿級' : `升級 $${signboardCost}`}
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 md:border-l md:border-[#1e332c] md:pl-4">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#eef5f2]">門前雨天撐傘與迎賓服務</div>
            <div className="text-[11px] text-[#8ba59b] mt-0.5">
              城外細雨或雷暴時於正門外迎賓接應，額外提升雨天滿意度 +4
            </div>
          </div>
          <button
            type="button"
            disabled={state.curbsideServiceOwned || state.cash < 540}
            onClick={onBuyCurbsideService}
            className="hud-btn-press px-3 py-1.5 rounded text-xs font-semibold font-mono-nums bg-[#223d34] hover:bg-[#2c5044] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#6ee7b7] whitespace-nowrap"
          >
            {state.curbsideServiceOwned ? '已啟用' : '啟用 $540'}
          </button>
        </div>
      </div>

      {/* v2.3 Loyalty Membership Program & Facility Insurance Plans */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded border border-[#22342e] bg-[#101816] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="text-xs font-semibold text-[#eef5f2]">
              驚魂夜行會員制（常客 <span className="font-mono-nums">{state.loyaltyMembers ?? 0}</span> 人）
            </div>
            <div className="text-[11px] text-[#8ba59b] mt-0.5">
              高滿意度場次自動累積會員，每 10 位會員帶來 +2% 穩定收益（上限 +24%）
            </div>
          </div>
          <button
            type="button"
            disabled={state.membershipProgramOwned || state.cash < 750}
            onClick={onBuyMembership}
            className="hud-btn-press px-3 py-1.5 rounded text-xs font-semibold font-mono-nums bg-[#1f3a31] hover:bg-[#2a4e42] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#6ee7b7] whitespace-nowrap"
          >
            {state.membershipProgramOwned ? '運作中' : '成立 $750'}
          </button>
        </div>

        <div className="p-4 rounded border border-[#22342e] bg-[#101816] space-y-2">
          <div className="text-xs font-semibold text-[#eef5f2]">場域意外與停電保險方案</div>
          <div
            role="radiogroup"
            aria-label="場域意外保險方案"
            className="grid grid-cols-3 gap-1.5"
          >
            {(
              [
                { id: 'none', label: '無投保', sub: '$0/場' },
                { id: 'basic', label: '基礎險 (-50%)', sub: '$35/場' },
                { id: 'premium', label: '尊榮險 (-85%)', sub: '$75/場' },
              ] as const
            ).map((opt) => {
              const active = (state.insurancePlan ?? 'none') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectInsurance(opt.id)}
                  className={`hud-btn-press py-1.5 px-2 rounded text-[11px] border transition-colors ${
                    active
                      ? 'bg-[#214237] text-[#6ee7b7] border-[#34d399]/70 font-semibold'
                      : 'bg-[#0c1412] text-[#8ba59b] border-[#1f302a] hover:bg-[#14201c]'
                  }`}
                >
                  <div>{opt.label}</div>
                  <div className="text-[10px] font-mono-nums opacity-80">{opt.sub}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 1: Weather + Power Grid + Safety & Security Infrastructure */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Power Grid & Weather */}
        <div className="p-4 rounded border border-[#22342e] bg-[#101816] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#eef5f2]">全館電力配電與夜場天象</h3>
            <span className="text-[11px] px-2 py-0.5 rounded bg-[#15241f] text-[#7dd3fc]">
              {weather.label}
            </span>
          </div>
          <p className="text-[11px] text-[#8ba59b] leading-relaxed">{weather.description}</p>

          <div className="space-y-1.5 pt-1">
            <div className="flex items-center justify-between text-xs font-mono-nums">
              <span className="text-[#8ba59b]">配電負載</span>
              <span className={power.overloaded ? 'text-[#f87171] font-semibold' : 'text-[#6ee7b7]'}>
                {power.loadKw} kW / {power.capacityKw} kW ({power.utilizationPct}%)
              </span>
            </div>
            <div className="h-2 rounded bg-[#182621] overflow-hidden">
              <div
                className="h-full rounded transition-all"
                style={{
                  width: `${Math.min(100, power.utilizationPct)}%`,
                  backgroundColor: power.overloaded ? '#ef4444' : power.utilizationPct > 80 ? '#f59e0b' : '#34d399',
                }}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              disabled={(state.powerGrid?.upgradeLevel ?? 0) >= 3 || state.cash < powerUpgradeCost}
              onClick={onUpgradePower}
              className="hud-btn-press flex-1 px-3 py-1.5 rounded text-xs font-medium font-mono-nums bg-[#1a2e27] hover:bg-[#244036] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#6ee7b7] border border-[#2a4a3f] transition-colors"
            >
              {(state.powerGrid?.upgradeLevel ?? 0) >= 3
                ? '配電 Lv.3 滿級'
                : `擴容 +45kW ($${powerUpgradeCost})`}
            </button>
            <button
              type="button"
              disabled={state.powerGrid?.backupGeneratorOwned || state.cash < 980}
              onClick={onBuyGenerator}
              className="hud-btn-press flex-1 px-3 py-1.5 rounded text-xs font-medium font-mono-nums bg-[#221c12] hover:bg-[#312818] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#fbbf24] border border-[#6e5524] transition-colors"
            >
              {state.powerGrid?.backupGeneratorOwned ? '備用發電機：已安裝' : '柴油備用發電機 ($980)'}
            </button>
          </div>
        </div>

        {/* Safety Station & Security Drills */}
        <div className="p-4 rounded border border-[#22342e] bg-[#101816] space-y-3">
          <h3 className="text-sm font-semibold text-[#eef5f2]">場外安全防護與緊急疏散演練</h3>
          <div className="space-y-2.5 text-xs">
            <div className="p-3 rounded border border-[#1d2e28] bg-[#0c1412] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-semibold text-[#eef5f2]">場外醫護急救與安撫站</div>
                <div className="text-[11px] text-[#8ba59b] mt-0.5">
                  防止過度驚嚇投訴並穩定提升每場滿意度 +3
                </div>
              </div>
              <button
                type="button"
                disabled={state.safetyStationOwned || state.cash < 820}
                onClick={onBuySafetyStation}
                className="hud-btn-press px-3 py-1.5 rounded text-xs font-semibold font-mono-nums bg-[#1f3a31] hover:bg-[#2a4e42] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#6ee7b7] whitespace-nowrap"
              >
                {state.safetyStationOwned ? '已建置' : '建置 $820'}
              </button>
            </div>

            <div className="p-3 rounded border border-[#1d2e28] bg-[#0c1412] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="font-semibold text-[#eef5f2]">
                  安全監控與疏散演練（Lv.<span className="font-mono-nums">{state.securityLevel ?? 0}</span> / 3）
                </div>
                <div className="text-[11px] text-[#8ba59b] mt-0.5">
                  每級減免強制停工退票補償 20%（最高減免 60%）
                </div>
              </div>
              <button
                type="button"
                disabled={(state.securityLevel ?? 0) >= 3 || state.cash < securityCost}
                onClick={onUpgradeSecurity}
                className="hud-btn-press px-3 py-1.5 rounded text-xs font-semibold font-mono-nums bg-[#1f3a31] hover:bg-[#2a4e42] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#6ee7b7] whitespace-nowrap"
              >
                {(state.securityLevel ?? 0) >= 3 ? '已滿級' : `升級 $${securityCost}`}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Business Loans & City Competitors */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Commercial Loans */}
        <div className="p-4 rounded border border-[#22342e] bg-[#101816] space-y-3">
          <h3 className="text-sm font-semibold text-[#eef5f2]">銀行商業融資與分期還款</h3>
          {state.activeLoan ? (
            <div className="p-3.5 rounded border border-[#6e5524] bg-[#1b160d] space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-[#fbbf24]">{state.activeLoan.name}</span>
                <span className="font-mono-nums text-[#eef5f2]">
                  剩餘 {state.activeLoan.sessionsLeft} 期
                </span>
              </div>
              <div className="text-xs font-mono-nums text-[#8ba59b]">
                待還餘額：${state.activeLoan.remainingBalance.toLocaleString()}（每場自動扣繳 $
                {state.activeLoan.perSessionPayment}）
              </div>
              <button
                type="button"
                disabled={state.cash < Math.round(state.activeLoan.remainingBalance * 0.95)}
                onClick={onRepayLoanEarly}
                className="hud-btn-press w-full py-1.5 rounded text-xs font-semibold font-mono-nums bg-[#34d399] hover:bg-[#4adeaa] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#07110e]"
              >
                提前結清（享 95 折省息：${Math.round(state.activeLoan.remainingBalance * 0.95).toLocaleString()}）
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {LOAN_OFFERS.map((offer) => {
                const repOk = state.reputation >= offer.reputationReq;
                return (
                  <div
                    key={offer.id}
                    className="p-2.5 rounded border border-[#1d2e28] bg-[#0c1412] flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#eef5f2] truncate min-w-0">
                        {offer.name}{' '}
                        <span className="font-mono-nums text-[#f59e0b]">+${offer.principal.toLocaleString()}</span>
                      </div>
                      <div className="text-[11px] text-[#8ba59b]">{offer.description}</div>
                    </div>
                    <button
                      type="button"
                      disabled={!repOk}
                      onClick={() => onTakeLoan(offer.id)}
                      className="hud-btn-press px-3 py-1 rounded text-xs font-semibold font-mono-nums bg-[#223d34] hover:bg-[#2c5044] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e] text-[#6ee7b7] whitespace-nowrap"
                    >
                      {repOk ? '立即申貸' : `口碑 ${offer.reputationReq}`}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* City Competitors Leaderboard */}
        <div className="p-4 rounded border border-[#22342e] bg-[#101816] space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#eef5f2]">同城競品市占排行榜</h3>
            <span className="text-xs font-mono-nums text-[#34d399]">我方評分 {brand.score}</span>
          </div>
          <div className="space-y-2.5">
            {(state.competitors ?? []).length === 0 ? (
              <div className="flex items-center gap-2.5 p-3 rounded border border-[#1d2e28] bg-[#0c1412] text-[#8ba59b]">
                <IconChart className="w-4 h-4 shrink-0" />
                <span className="text-[11px] leading-relaxed">目前尚無同城競品資料，隨場次推進後公布對手市占。</span>
              </div>
            ) : (
              (state.competitors ?? []).map((comp) => (
              <div
                key={comp.id}
                className={`p-3 rounded border space-y-1.5 ${
                  comp.surpassed ? 'border-[#255243] bg-[#0f1f19]' : 'border-[#1d2e28] bg-[#0c1412]'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#eef5f2] min-w-0 truncate">
                    {comp.name}{' '}
                    <span className="text-[11px] font-normal text-[#8ba59b]">({comp.specialty})</span>
                  </span>
                  <span className={`font-mono-nums text-[11px] ${comp.surpassed ? 'text-[#34d399]' : 'text-[#f59e0b]'}`}>
                    {comp.surpassed ? '已超越 (+$500 達成)' : `評分 ${comp.rating}`}
                  </span>
                </div>
                <div className="h-1.5 rounded bg-[#182621] overflow-hidden">
                  <div
                    className="h-full rounded"
                    style={{
                      width: `${comp.rating}%`,
                      backgroundColor: comp.surpassed ? '#34d399' : '#f59e0b',
                    }}
                  />
                </div>
              </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Scare Pacing Scripts & Seasonal Venue Decor */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 rounded border border-[#22342e] bg-[#101816] space-y-2.5">
          <h3 className="text-sm font-semibold text-[#eef5f2]">機關連鎖劇本節奏編排</h3>
          <div
            role="radiogroup"
            aria-label="機關連鎖劇本節奏"
            className="grid grid-cols-1 sm:grid-cols-2 gap-2"
          >
            {SCARE_SCRIPTS.map((sc) => {
              const active = (state.scareScript ?? 'balanced') === sc.id;
              return (
                <button
                  key={sc.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onSelectScareScript(sc.id)}
                  className={`hud-btn-press text-left p-3 rounded border transition-colors ${
                    active
                      ? 'border-[#34d399]/70 bg-[#142922]'
                      : 'border-[#1f302a] bg-[#0c1412] hover:bg-[#121e1a]'
                  }`}
                >
                  <div className="text-xs font-semibold text-[#eef5f2]">{sc.name}</div>
                  <div className="text-[10px] text-[#8ba59b] mt-1 leading-relaxed">{sc.description}</div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="p-4 rounded border border-[#22342e] bg-[#101816] space-y-2.5">
          <h3 className="text-sm font-semibold text-[#eef5f2]">季節限定主題佈置檔期</h3>
          <div
            role="radiogroup"
            aria-label="季節限定主題佈置"
            className="grid grid-cols-1 sm:grid-cols-2 gap-2"
          >
            {SEASONAL_THEMES.map((th) => {
              const active = (state.seasonalTheme ?? 'none') === th.id;
              const canAfford = state.cash >= th.setupCost;
              return (
                <button
                  key={th.id}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  disabled={!active && !canAfford}
                  onClick={() => onSelectSeasonalTheme(th.id)}
                  className={`hud-btn-press text-left p-3 rounded border transition-colors ${
                    active
                      ? 'border-[#f59e0b]/70 bg-[#1f190e]'
                      : canAfford
                        ? 'border-[#1f302a] bg-[#0c1412] hover:bg-[#121e1a]'
                        : 'border-[#22342e] bg-[#17221e] text-[#5e746c]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-[#eef5f2]">{th.name}</span>
                    <span className="text-[10px] font-mono-nums text-[#f59e0b]">
                      {active ? '佈置中' : th.setupCost === 0 ? '免費' : `$${th.setupCost}`}
                    </span>
                  </div>
                  <div className="text-[10px] text-[#8ba59b] mt-1 leading-relaxed">{th.description}</div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Row 4: Merchandise R&D & Cross-Venue Tech Research Center */}
      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#eef5f2]">
          出口紀念品與主題餐飲研發（已上架 <span className="font-mono-nums">{(state.researchedMerch ?? []).length}</span> / <span className="font-mono-nums">{MERCH_CATALOG.length}</span>）
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {MERCH_CATALOG.map((item) => {
            const owned = (state.researchedMerch ?? []).includes(item.id);
            const canAfford = state.cash >= item.researchCost;
            return (
              <div
                key={item.id}
                className={`p-3.5 rounded border flex flex-col justify-between gap-2 ${
                  owned ? 'border-[#255243] bg-[#0f1f19]' : 'border-[#20302b] bg-[#101816]'
                }`}
              >
                <div>
                  <div className="text-xs font-semibold text-[#eef5f2] min-w-0 truncate">{item.name}</div>
                  <div className="text-[11px] font-mono-nums text-[#34d399] mt-0.5">
                    每位遊客 +${item.revenuePerGuest}
                  </div>
                  <p className="text-[10px] text-[#8ba59b] mt-1 leading-relaxed">{item.description}</p>
                </div>
                <button
                  type="button"
                  disabled={owned || !canAfford}
                  onClick={() => onResearchMerch(item.id)}
                  className={`hud-btn-press w-full py-1 rounded text-[11px] font-semibold font-mono-nums ${
                    owned
                      ? 'bg-[#162b23] text-[#34d399]'
                      : canAfford
                        ? 'bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e]'
                        : 'bg-[#17221e] text-[#5e746c] border border-[#22342e]'
                  }`}
                >
                  {owned ? '已上架熱賣' : `研發 $${item.researchCost}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-semibold text-[#eef5f2]">
          營運研發中心 — 跨館永久科技（已研發 <span className="font-mono-nums">{(state.researchedTechs ?? []).length}</span> / <span className="font-mono-nums">{TECH_RESEARCH_CATALOG.length}</span>）
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {TECH_RESEARCH_CATALOG.map((tech) => {
            const owned = (state.researchedTechs ?? []).includes(tech.id);
            const canAfford = state.cash >= tech.cost;
            return (
              <div
                key={tech.id}
                className={`p-3.5 rounded border flex flex-col justify-between gap-2.5 ${
                  owned ? 'border-[#255243] bg-[#0f1f19]' : 'border-[#20302b] bg-[#101816]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#eef5f2] min-w-0 truncate">{tech.name}</span>
                    <span className="text-[10px] font-mono-nums text-[#f59e0b]">
                      {owned ? '已啟用' : `$${tech.cost}`}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#6ee7b7] mt-0.5">{tech.effectSummary}</div>
                  <p className="text-[10px] text-[#8ba59b] mt-1 leading-relaxed">{tech.description}</p>
                </div>
                <button
                  type="button"
                  disabled={owned || !canAfford}
                  onClick={() => onResearchTech(tech.id)}
                  className={`hud-btn-press w-full py-1.5 rounded text-xs font-semibold font-mono-nums ${
                    owned
                      ? 'bg-[#162b23] text-[#34d399]'
                      : canAfford
                        ? 'bg-[#1f3a31] hover:bg-[#2a4e42] text-[#6ee7b7]'
                        : 'bg-[#17221e] text-[#5e746c] border border-[#22342e]'
                  }`}
                >
                  {owned ? '全館生效中' : '投入研發'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
