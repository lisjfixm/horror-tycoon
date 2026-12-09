import React, { useMemo, useState } from 'react';
import { IconClipboard } from './Icons';
import type { GameState } from '../game/types';
import {
  MAX_CUSTOM_SCENARIOS,
  PRESET_SCENARIOS,
  SCENARIO_MOOD_META,
  computeScenarioImpact,
  getActiveCustomScenario,
  type CustomScenarioDef,
  type ScenarioColorMood,
} from '../game/v11Systems';

interface V11StudioPanelProps {
  state: GameState;
  onSaveScenario: (draft: Omit<CustomScenarioDef, 'id' | 'createdAt'> & { id?: string }) => void;
  onSelectScenario: (id: string | null) => void;
  onDeleteScenario: (id: string) => void;
  onRunFleetTuneUp: () => void;
}

export function V11StudioPanel({
  state,
  onSaveScenario,
  onSelectScenario,
  onDeleteScenario,
  onRunFleetTuneUp,
}: V11StudioPanelProps) {
  const [name, setName] = useState('午夜特調驚魂夜');
  const [scareLevel, setScareLevel] = useState(4);
  const [puzzleLevel, setPuzzleLevel] = useState(4);
  const [fogDensity, setFogDensity] = useState(2);
  const [colorMood, setColorMood] = useState<ScenarioColorMood>('crimson');

  const scenarios = state.v11?.scenarios ?? [];
  const trimmedName = name.trim();
  const nameValid = trimmedName.length > 0;
  const activeScenario = useMemo(() => getActiveCustomScenario(state), [state]);
  const previewImpact = useMemo(
    () =>
      computeScenarioImpact({
        id: 'preview',
        name,
        scareLevel,
        puzzleLevel,
        fogDensity,
        colorMood,
        createdAt: '',
      }),
    [name, scareLevel, puzzleLevel, fogDensity, colorMood],
  );

  return (
    <div className="space-y-5">
      {/* Fleet Tune-Up + Active Scenario Status */}
      <div className="hud-card rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#eef5f2]">
            自訂劇本工坊與全館總體檢
          </h3>
          <p className="text-[11px] text-[#8ba59b] mt-0.5">
            目前演出劇本：
            <span className="text-[#34d399] font-semibold">
              {activeScenario ? `「${activeScenario.name}」` : '標準原版劇本'}
            </span>
            {activeScenario && `（色調：${SCENARIO_MOOD_META[activeScenario.colorMood]?.label ?? '標準'}）`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          {activeScenario && (
            <button
              type="button"
              onClick={() => onSelectScenario(null)}
              className="hud-btn-press px-2.5 py-1.5 rounded text-xs bg-[#182621] hover:bg-[#22362f] text-[#8ba59b]"
            >
              恢復原版劇本
            </button>
          )}
          <button
            type="button"
            onClick={onRunFleetTuneUp}
            className="hud-btn-press px-3 py-1.5 rounded-md text-xs font-semibold bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e]"
          >
            全館一鍵總體檢（修滿耐久＋清故障）
          </button>
        </div>
      </div>

      {/* Quick Preset Templates */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-[#dce7e2]">一鍵套用專業範本</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {PRESET_SCENARIOS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() =>
                onSaveScenario({
                  id: preset.id,
                  name: preset.name,
                  scareLevel: preset.scareLevel,
                  puzzleLevel: preset.puzzleLevel,
                  fogDensity: preset.fogDensity,
                  colorMood: preset.colorMood,
                })
              }
              className="hud-btn-press text-left rounded-md border border-[#20332c] hover:border-[#34d399]/70 bg-[#101a17] p-2.5 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#eef5f2] min-w-0 truncate">{preset.name}</span>
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: SCENARIO_MOOD_META[preset.colorMood].css }}
                />
              </div>
              <div className="text-[10px] font-mono-nums text-[#8ba59b] mt-1">
                驚嚇 Lv.{preset.scareLevel} · 解謎 Lv.{preset.puzzleLevel} · 煙霧 Lv.{preset.fogDensity}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Custom Builder Form */}
      <div className="rounded-md border border-[#21342d] bg-[#0e1614] p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-semibold text-[#dce7e2]">設計全新自訂劇本</h4>
          <span className="text-[11px] font-mono-nums text-[#f59e0b]">
            預估：收益 +{previewImpact.revenueBonusPct}% · 滿意 +{previewImpact.satisfactionBonus}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label htmlFor="scenario-name" className="block text-[11px] text-[#8ba59b] mb-1">劇本名稱</label>
            <input
              id="scenario-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={28}
              aria-invalid={!nameValid}
              className="w-full px-2.5 py-1.5 rounded bg-[#14201c] border border-[#283e36] text-[#eef5f2] text-xs focus:border-[#34d399]"
            />
            {!nameValid && (
              <p className="text-[11px] text-[#f87171] mt-1">劇本名稱不能為全空白</p>
            )}
          </div>

          <div>
            <label className="block text-[11px] text-[#8ba59b] mb-1">3D 場內氛圍光色</label>
            <div
              role="radiogroup"
              aria-label="3D 場內氛圍光色"
              className="flex items-center gap-1.5"
            >
              {(Object.keys(SCENARIO_MOOD_META) as ScenarioColorMood[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="radio"
                  aria-checked={colorMood === m}
                  onClick={() => setColorMood(m)}
                  className={`hud-btn-press flex-1 py-1.5 rounded text-[11px] border transition-colors ${
                    colorMood === m
                      ? 'bg-[#1d332c] text-[#eef5f2] border-[#34d399]'
                      : 'bg-[#131e1b] text-[#8ba59b] border-[#22342e]'
                  }`}
                >
                  {SCENARIO_MOOD_META[m].label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[11px] text-[#8ba59b] mb-1">
              驚嚇強度：Lv.{scareLevel}
            </label>
            <input
              type="range"
              min={1}
              max={5}
              value={scareLevel}
              aria-label="驚嚇強度"
              onChange={(e) => setScareLevel(Number(e.target.value))}
              className="w-full accent-[#34d399]"
            />
          </div>

          <div>
            <label className="block text-[11px] text-[#8ba59b] mb-1">
              解謎密度：Lv.{puzzleLevel}
            </label>
            <input
              type="range"
              min={1}
              max={5}
              value={puzzleLevel}
              aria-label="解謎密度"
              onChange={(e) => setPuzzleLevel(Number(e.target.value))}
              className="w-full accent-[#34d399]"
            />
          </div>

          <div className="sm:col-span-2 flex items-center justify-between gap-3 pt-1">
            <div className="flex-1">
              <label className="block text-[11px] text-[#8ba59b] mb-1">
                煙霧濃度：Lv.{fogDensity}
              </label>
              <input
                type="range"
                min={0}
                max={3}
                value={fogDensity}
                aria-label="煙霧濃度"
                onChange={(e) => setFogDensity(Number(e.target.value))}
                className="w-full accent-[#f59e0b]"
              />
            </div>
            <button
              type="button"
              disabled={!nameValid}
              onClick={() =>
                onSaveScenario({
                  name: trimmedName,
                  scareLevel,
                  puzzleLevel,
                  fogDensity,
                  colorMood,
                })
              }
              className={`hud-btn-press px-4 py-2 rounded text-xs font-semibold whitespace-nowrap ${
                nameValid
                  ? 'bg-[#f59e0b] hover:bg-[#fbbf24] text-[#07110e]'
                  : 'bg-[#17221e] text-[#5e746c] border border-[#22342e] cursor-not-allowed'
              }`}
            >
              儲存並立即啟用
            </button>
          </div>
        </div>
      </div>

      {/* Saved Custom Scenarios List */}
      <div className="space-y-2">
        <h4 className="text-xs font-semibold text-[#dce7e2]">
          我的劇本庫（<span className="font-mono-nums">{scenarios.length}</span> / <span className="font-mono-nums">{MAX_CUSTOM_SCENARIOS}</span>）
        </h4>
        {scenarios.length === 0 ? (
          <div className="flex items-center gap-2.5 p-3 rounded-md border border-[#1f302a] bg-[#0d1513] text-[#8ba59b]">
            <IconClipboard className="w-4 h-4 shrink-0" />
            <span className="text-[11px] leading-relaxed">尚未儲存自訂劇本，可套用上方專業範本，或在下方設計全新劇本。</span>
          </div>
        ) : (
          <div className="space-y-1.5">
            {scenarios.map((sc) => {
              const isActive = activeScenario?.id === sc.id;
              const imp = computeScenarioImpact(sc);
              return (
                <div
                  key={sc.id}
                  className={`rounded-md border px-3 py-2.5 flex items-center justify-between gap-3 ${
                    isActive
                      ? 'border-[#34d399]/70 bg-[#10221c]'
                      : 'border-[#1f302a] bg-[#0d1513]'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-[#eef5f2] min-w-0 truncate">
                      {sc.name}{' '}
                      <span className="text-[10px] font-normal text-[#8ba59b]">
                        · {SCENARIO_MOOD_META[sc.colorMood].label}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono-nums text-[#8ba59b] mt-0.5">
                      收益 +{imp.revenueBonusPct}% · 滿意 +{imp.satisfactionBonus} · 驚嚇 {sc.scareLevel} / 解謎 {sc.puzzleLevel}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectScenario(isActive ? null : sc.id)}
                      className={`hud-btn-press px-2.5 py-1 rounded text-[11px] font-semibold ${
                        isActive
                          ? 'bg-[#1a3a2f] text-[#6ee7b7]'
                          : 'bg-[#34d399] hover:bg-[#4adeaa] text-[#07110e]'
                      }`}
                    >
                      {isActive ? '停用' : '啟用'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteScenario(sc.id)}
                      className="hud-btn-press px-2 py-1 rounded text-[11px] bg-[#2a1515] hover:bg-[#3a1d1d] text-[#f87171]"
                    >
                      刪除
                    </button>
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
