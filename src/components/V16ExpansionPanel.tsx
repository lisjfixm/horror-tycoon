import React from 'react';
import type { GameState } from '../game/types';
import {
  AD_TIER_COSTS,
  AD_TIER_DEMAND_MULT,
  AD_TIER_REPORTER_RISK,
  BRANCH_TEMPLATES,
  BRANCH_UNLOCK_EARNINGS,
  FORUM_AD_COST,
  VIP_CARD_COST,
} from '../game/v16Systems';
import { IconClipboard, IconKey, IconOverview } from './Icons';

const AD_TIER_LABELS = ['不投放', '小廣告', '大廣告', '上熱搜'] as const;

interface V16ExpansionPanelProps {
  state: GameState;
  onPurchaseVip: () => void;
  onPlaceAd: (tier: 0 | 1 | 2 | 3) => void;
  onToggleForumAd: () => void;
  onUnlockBranch: (templateId: string) => void;
  onAssignBranchStaff: (branchId: string, staffId: string) => void;
  onRemoveBranchStaff: (branchId: string, staffId: string) => void;
}

export function V16ExpansionPanel({
  state,
  onPurchaseVip,
  onPlaceAd,
  onToggleForumAd,
  onUnlockBranch,
  onAssignBranchStaff,
  onRemoveBranchStaff,
}: V16ExpansionPanelProps) {
  const followers = state.followers ?? 0;
  const streamRevenue = state.streamRevenue ?? 0;
  const badReviewCount = state.badReviewCount ?? 0;
  const vipMembers = state.vipMembers ?? [];
  const ads = state.ads ?? { tier: 0, forumAd: false, spentTotal: 0, reporterRisk: 0 };
  const branches = state.branches ?? [];
  const totalEarned = state.totalEarned ?? 0;
  const unlockProgress = Math.min(1, totalEarned / BRANCH_UNLOCK_EARNINGS);
  const activeStaff = (state.staff ?? []).filter((s) => !s.quit);
  const vipAfford = state.cash >= VIP_CARD_COST;
  const forumAfford = ads.forumAd || state.cash >= FORUM_AD_COST;

  return (
    <div className="space-y-4">
      {/* 主播直播與粉絲經濟 */}
      <div className="hud-card rounded-xl p-4 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-[#eef5f2]">主播直播與粉絲經濟</h3>
          <p className="text-[11px] text-[#8ba59b] mt-0.5 leading-relaxed">
            在場主播的精彩鏡頭累計漲粉，禮金隨精彩鏡頭加成；冷場或崩潰則流失粉絲、留下差評並小降聲譽。
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-[#101816] border border-[#22342e] py-2.5">
            <div className="font-mono-nums tabular-nums whitespace-nowrap text-base font-semibold text-[#6ee7b7]">
              {followers.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#8ba59b] mt-0.5">累積粉絲</div>
          </div>
          <div className="rounded-lg bg-[#101816] border border-[#22342e] py-2.5">
            <div className="font-mono-nums tabular-nums whitespace-nowrap text-base font-semibold text-[#fbbf24]">
              ${streamRevenue.toLocaleString()}
            </div>
            <div className="text-[11px] text-[#8ba59b] mt-0.5">累計禮金</div>
          </div>
          <div className="rounded-lg bg-[#101816] border border-[#22342e] py-2.5">
            <div className="font-mono-nums tabular-nums whitespace-nowrap text-base font-semibold text-[#f87171]">
              {badReviewCount}
            </div>
            <div className="text-[11px] text-[#8ba59b] mt-0.5">累計差評</div>
          </div>
        </div>
      </div>

      {/* 4B VIP 會員卡 */}
      <div className="hud-card rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-semibold text-[#eef5f2]">
              VIP 會員卡（<span className="font-mono-nums tabular-nums">{vipMembers.length}</span> 名）
            </h3>
            <p className="text-[11px] text-[#8ba59b] mt-0.5 leading-relaxed">
              辦卡 ${VIP_CARD_COST.toLocaleString()}，回訪自帶 1–2 位同伴；被嚇視為值回票價主動續卡，連續 3 晚未嚇則退卡留負評。
            </p>
          </div>
          <button
            type="button"
            disabled={!vipAfford}
            onClick={onPurchaseVip}
            className="hud-btn-press px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap transition-colors bg-[#f59e0b] hover:bg-[#fbbf24] text-[#07110e] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e]"
          >
            開立 VIP 卡（<span className="font-mono-nums tabular-nums">${VIP_CARD_COST.toLocaleString()}</span>）
          </button>
        </div>
        {vipMembers.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-lg border border-[#1f302a] bg-[#0e1614] px-3 py-3">
            <IconKey className="w-4 h-4 shrink-0 text-[#5e746c]" />
            <span className="text-[11px] leading-relaxed text-[#8ba59b]">
              目前尚無 VIP 會員，辦卡後會員回訪會自帶同伴。
            </span>
          </div>
        ) : (
          <div className="space-y-2">
            {vipMembers.map((v) => (
              <div
                key={v.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#101816] border border-[#22342e] px-3 py-2 transition-colors hover:border-[#34d399]/45"
              >
                <span className="text-xs text-[#eef5f2] font-mono-nums tabular-nums">{v.id}</span>
                <span className="text-[11px] text-[#8ba59b]">
                  在場 <span className="font-mono-nums tabular-nums">{v.nightsActive}</span> 晚 · 同伴{' '}
                  <span className="font-mono-nums tabular-nums">{v.companions}</span> 位 · 續卡{' '}
                  <span className="font-mono-nums tabular-nums">{v.renewals}</span> 次
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold whitespace-nowrap ${
                    v.unscaredNights > 0
                      ? 'bg-[#1a1811] text-[#fbbf24]'
                      : 'bg-[#183329] text-[#34d399]'
                  }`}
                >
                  未嚇 <span className="font-mono-nums tabular-nums">{v.unscaredNights}</span> 晚
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4C 廣告投放 */}
      <div className="hud-card rounded-xl p-4 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-[#eef5f2]">廣告投放</h3>
          <p className="text-[11px] text-[#8ba59b] mt-0.5 leading-relaxed">
            檔次越高人流倍率越高，上熱搜會抬高記者風險；靈異論壇廣告便宜，只吸引高膽量硬核客群，可與一般廣告並存。
          </p>
        </div>
        <div
          role="radiogroup"
          aria-label="廣告投放檔次"
          className="grid grid-cols-2 md:grid-cols-4 gap-2"
        >
          {AD_TIER_LABELS.map((label, tier) => {
            const cost = AD_TIER_COSTS[tier];
            const active = ads.tier === tier;
            const afford = tier === 0 || state.cash >= cost;
            return (
              <button
                key={label}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={!afford || active}
                onClick={() => onPlaceAd(tier as 0 | 1 | 2 | 3)}
                className={`hud-btn-press rounded-lg border px-2 py-2 text-left transition-colors ${
                  active
                    ? 'bg-[#183329] text-[#6ee7b7] border-[#34d399]/45'
                    : afford
                      ? 'bg-[#121c19] text-[#dce7e2] border-[#22342e] hover:bg-[#182622] hover:border-[#2c423b]'
                      : 'bg-[#17221e] text-[#5e746c] border-[#22342e]'
                }`}
              >
                <div className="text-xs font-semibold">{label}</div>
                <div className="text-[10px] text-[#8ba59b] mt-0.5 whitespace-nowrap">
                  {tier === 0 ? '—' : (
                    <span className="font-mono-nums tabular-nums">${cost.toLocaleString()}</span>
                  )} · 人流 ×<span className="font-mono-nums tabular-nums">{AD_TIER_DEMAND_MULT[tier].toFixed(2)}</span>
                </div>
                {AD_TIER_REPORTER_RISK[tier] > 0 && (
                  <div className="text-[10px] text-[#f87171] whitespace-nowrap">
                    記者風險 +<span className="font-mono-nums tabular-nums">{AD_TIER_REPORTER_RISK[tier].toFixed(2)}</span>
                  </div>
                )}
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            aria-pressed={ads.forumAd}
            disabled={!forumAfford}
            onClick={onToggleForumAd}
            className={`hud-btn-press px-3 py-1.5 rounded-md text-xs border transition-colors whitespace-nowrap ${
              ads.forumAd
                ? 'bg-[#183329] text-[#6ee7b7] border-[#34d399]/45'
                : forumAfford
                  ? 'bg-[#121c19] text-[#dce7e2] border-[#22342e] hover:bg-[#182622] hover:border-[#2c423b]'
                  : 'bg-[#17221e] text-[#5e746c] border-[#22342e]'
            }`}
          >
            {ads.forumAd ? '靈異論壇廣告：投放中（點擊撤下）' : (
              <>靈異論壇廣告（<span className="font-mono-nums tabular-nums">${FORUM_AD_COST.toLocaleString()}</span>）</>
            )}
          </button>
          <span className="text-[11px] text-[#8ba59b] whitespace-nowrap">
            累計廣告支出 <span className="font-mono-nums tabular-nums">${ads.spentTotal.toLocaleString()}</span> · 記者風險{' '}
            <span className="font-mono-nums tabular-nums">{ads.reporterRisk.toFixed(2)}</span>
          </span>
        </div>
      </div>

      {/* 4D 分店經營 */}
      <div className="hud-card rounded-xl p-4 space-y-3">
        <div>
          <h3 className="text-sm font-semibold text-[#eef5f2]">分店經營</h3>
          <p className="text-[11px] text-[#8ba59b] mt-0.5 leading-relaxed">
            主店累計營收達 ${BRANCH_UNLOCK_EARNINGS.toLocaleString()} 解鎖開分店；分店被動產出穩定淨收入，不受主店午夜事件或停業連鎖波及。
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex-1 h-2 rounded-full bg-[#13201d] overflow-hidden">
            <div
              className="h-full bg-[#34d399]"
              style={{ width: `${Math.round(unlockProgress * 100)}%` }}
            />
          </div>
          <span className="text-[11px] font-mono-nums tabular-nums text-[#8ba59b] whitespace-nowrap">
            ${totalEarned.toLocaleString()} / ${BRANCH_UNLOCK_EARNINGS.toLocaleString()}
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {BRANCH_TEMPLATES.map((tpl) => {
            const opened = branches.some((b) => b.id === tpl.id);
            const canOpen = !opened && totalEarned >= BRANCH_UNLOCK_EARNINGS;
            return (
              <div
                key={tpl.id}
                className="rounded-lg bg-[#101816] border border-[#22342e] px-3 py-2.5 space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#eef5f2] truncate min-w-0">{tpl.name}</div>
                    <div className="text-[10px] text-[#8ba59b]">
                      {tpl.city} · 每晚淨收入 <span className="font-mono-nums tabular-nums">${tpl.baseIncome.toLocaleString()}</span>
                    </div>
                  </div>
                  {opened ? (
                    <span className="px-2.5 py-1 rounded text-[11px] font-semibold bg-[#183329] text-[#34d399] whitespace-nowrap">
                      已開設
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={!canOpen}
                      onClick={() => onUnlockBranch(tpl.id)}
                      className="hud-btn-press px-2.5 py-1 rounded text-[11px] font-semibold whitespace-nowrap transition-colors bg-[#f59e0b] hover:bg-[#fbbf24] text-[#07110e] disabled:bg-[#17221e] disabled:text-[#5e746c] disabled:border-[#22342e]"
                    >
                      開設分店
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        {branches.length === 0 ? (
          <div className="flex items-center gap-2.5 rounded-lg border border-[#1f302a] bg-[#0e1614] px-3 py-3">
            <IconOverview className="w-4 h-4 shrink-0 text-[#5e746c]" />
            <span className="text-[11px] leading-relaxed text-[#8ba59b]">
              尚未開設分店，累計營收達標後可從上方型態開設。
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            {branches.map((branch) => {
              const staffIds = branch.staffIds ?? [];
              const assignable = activeStaff.filter((s) => !staffIds.includes(s.id));
              return (
                <div
                  key={branch.id}
                  className="rounded-lg bg-[#101816] border border-[#22342e] px-3 py-2.5 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-[#eef5f2] truncate min-w-0">
                        {branch.name} · {branch.city}
                      </div>
                      <div className="text-[10px] text-[#8ba59b]">
                        每晚淨收入 <span className="font-mono-nums tabular-nums">${(branch.nightlyIncome ?? 0).toLocaleString()}</span> · 已營運{' '}
                        <span className="font-mono-nums tabular-nums">{branch.nightsRun}</span> 晚
                      </div>
                    </div>
                    <span className="text-[10px] text-[#8ba59b] font-mono-nums tabular-nums whitespace-nowrap">
                      駐店 <span className="font-mono-nums tabular-nums">{staffIds.length}</span> 人
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 items-center">
                    {staffIds.map((sid) => {
                      const member = activeStaff.find((s) => s.id === sid);
                      return (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => onRemoveBranchStaff(branch.id, sid)}
                          className="hud-btn-press px-2 py-0.5 rounded text-[10px] bg-[#2a1515] text-[#f87171] border border-[#ef4444]/50 transition-colors hover:bg-[#3a1b1b]"
                        >
                          {member?.name ?? sid} · 撤回
                        </button>
                      );
                    })}
                    {assignable.map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => onAssignBranchStaff(branch.id, s.id)}
                        className="hud-btn-press px-2 py-0.5 rounded text-[10px] bg-[#1a2924] text-[#dce7e2] border border-[#2d453d] transition-colors hover:bg-[#243831]"
                      >
                        指派 {s.name}
                        {s.resting && <span className="text-[#5e746c]">（輪休）</span>}
                      </button>
                    ))}
                    {assignable.length === 0 && (
                      <span className="flex items-center gap-1.5 text-[10px] text-[#5e746c]">
                        <IconClipboard className="w-3.5 h-3.5 shrink-0" />
                        目前無可指派員工
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
