import { KITARA_GEOMETRY, KITARA_FLOOR_Y_MM } from "../../domain/kitaraGeometry";
import { MmText } from "./MmText";

const layers = [
  { key: "floor", color: "#f6f5f1" },
  { key: "floorSections", color: "#fffefa" },
  { key: "tier75", color: "#f7c594" },
  { key: "tier50", color: "#fff2b2" },
  { key: "tier25", color: "#d6f1db" },
  { key: "rear30", color: "#efedf7" },
  { key: "rear60", color: "#dcd8f0" },
] as const;

export function KitaraStageShapes() {
  return (
    <g aria-label="Kitara 大ホール・2026年全国大会の舞台図">
      {layers.map(({ key, color }) => (
        <g key={key} fill={color} stroke="#7c7b73" strokeWidth={17} strokeLinejoin="round">
          {KITARA_GEOMETRY[key].map((shape, i) => (
            <polygon key={i} points={shape.map(([x, y]) => `${x},${y}`).join(" ")} />
          ))}
        </g>
      ))}
      <g fill="#403c35">
        <MmText x_mm={0} y_mm={1750} fontSize_mm={270}>＋25cm</MmText>
        <MmText x_mm={0} y_mm={3170} fontSize_mm={270}>＋50cm</MmText>
        <MmText x_mm={0} y_mm={4620} fontSize_mm={270}>＋75cm</MmText>
        <MmText x_mm={2100} y_mm={5485} fontSize_mm={235}>＋30cm</MmText>
        <MmText x_mm={2100} y_mm={6090} fontSize_mm={235}>＋60cm</MmText>
        <MmText x_mm={0} y_mm={KITARA_FLOOR_Y_MM + 450} fontSize_mm={300}>客席側</MmText>
      </g>
    </g>
  );
}
