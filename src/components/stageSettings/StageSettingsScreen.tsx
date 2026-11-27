import { useRef, useState } from "react";
import {
  useDomainDispatch,
  useDomainState,
  useLoadDomainState,
} from "../../state/DomainStateContext";
import { parseSavedFileJson } from "../../import/importJson";
import type { DomainState } from "../../state/domainState";
import { FILE_EXTENSION } from "../../state/savedFile";
import { KITARA_PRESET, KITARA_PRESET_LABEL } from "../../domain/kitaraGeometry";
import { TierCard } from "./TierCard";
import { AllTierHeightForm } from "./AllTierHeightForm";

export function StageSettingsScreen() {
  const state = useDomainState();
  const dispatch = useDomainDispatch();
  const loadState = useLoadDomainState();
  const isKitara = state.stage.venuePreset === KITARA_PRESET;
  const sortedTiers = [...state.stage.tiers].sort((a, b) => a.order - b.order);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  // パース済みで、確認待ちの読み込み内容。現在の作業内容を丸ごと
  // 置き換える操作なので、ネイティブのconfirm()ではなくアプリ内の
  // モーダルで確認を挟む(見た目の統一とテストのしやすさのため)。
  const [pendingLoad, setPendingLoad] = useState<DomainState | null>(null);

  async function handleFileSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setLoadError(null);
    try {
      const text = await file.text();
      setPendingLoad(parseSavedFileJson(text));
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : "ファイルの読み込みに失敗しました。",
      );
    }
  }

  function confirmLoad() {
    if (!pendingLoad) return;
    loadState(pendingLoad);
    setPendingLoad(null);
  }

  return (
    <div className="screen">
      <h2>ステージ設定</h2>
      <div className="card">
        <div className="field-row" style={{ marginBottom: 0 }}>
          <label className="field-label" htmlFor="stage-shape">ステージの形</label>
          <select id="stage-shape" value={isKitara ? KITARA_PRESET : "straight"}
            onChange={(event) => dispatch({
              type: "SET_VENUE_PRESET",
              preset: event.target.value === KITARA_PRESET ? KITARA_PRESET : undefined,
            })}>
            <option value="straight">直線のひな壇（通常）</option>
            <option value={KITARA_PRESET}>{KITARA_PRESET_LABEL}</option>
          </select>
        </div>
        {isKitara ? (
          <p className="screen-hint" style={{ margin: "8px 0 0" }}>
            2026年全国大会の出演要項 最終版 p.13をもとにした配置用の図です。
            客席から見た向きで、扇形3段と奥の追加段を表示します。直線型に戻しても団員・立ち位置の座標は残ります。
          </p>
        ) : (
          <p className="screen-hint" style={{ margin: "8px 0 0" }}>
            床(段以外のステージスペース)は自動で描画します。
          </p>
        )}
      </div>

      <div className="card">
        <div className="field-row" style={{ marginBottom: 0 }}>
          <span className="field-label">作業内容の読み込み</span>
          <button onClick={() => fileInputRef.current?.click()}>
            ファイルから読み込む
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept={`.${FILE_EXTENSION},.json`}
            style={{ display: "none" }}
            onChange={handleFileSelected}
          />
        </div>
        {loadError && (
          <p
            style={{
              color: "var(--color-danger)",
              fontSize: "var(--font-sm)",
              margin: "8px 0 0",
            }}
          >
            {loadError}
          </p>
        )}
        <p className="screen-hint" style={{ margin: "8px 0 0" }}>
          「出力」画面で保存したファイル(.{FILE_EXTENSION})を読み込んで、続きから作業できます。
        </p>
      </div>

      {!isKitara && (
        <>
          {sortedTiers.length > 0 && <AllTierHeightForm />}
          {sortedTiers.map((tier, i) => (
            <TierCard
              key={tier.id}
              tier={tier}
              index={i}
              isFirst={i === 0}
              isLast={i === sortedTiers.length - 1}
            />
          ))}
          <button className="btn-primary" onClick={() => dispatch({ type: "ADD_TIER" })}>
            + 段を追加
          </button>
        </>
      )}

      {pendingLoad && (
        <div className="modal-overlay" onClick={() => setPendingLoad(null)}>
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="load-confirm-title"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id="load-confirm-title" style={{ marginBottom: "var(--space-3)" }}>
              ファイルの読み込み
            </h2>
            <p>
              現在の作業内容を、読み込んだ内容で置き換えます。この操作はUndo/Redoの履歴もリセットします。よろしいですか?
            </p>
            <div style={{ display: "flex", gap: "var(--space-2)" }}>
              <button className="btn-primary" onClick={confirmLoad}>
                読み込む
              </button>
              <button onClick={() => setPendingLoad(null)}>キャンセル</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
