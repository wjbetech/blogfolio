import { memo } from "react";
import { IconCheck } from "@tabler/icons-react";
import type { ColorTheme } from "@/app/types/themes";
import styles from "./Palette.module.css";

const swatches = ["headline", "accent-100", "accent-200", "accent-300", "button"] as const;

type Props = {
  theme: ColorTheme;
  selected: boolean;
  tabIndex: number;
  onSelect: (id: string) => void;
};

function Palette({ theme, onSelect, selected, tabIndex }: Props) {
  return (
    <button
      type="button"
      className={styles.palette}
      data-palette-id={theme.id}
      aria-pressed={selected}
      tabIndex={tabIndex}
      onClick={() => onSelect(theme.id)}
    >
      <span className={styles.preview} data-theme={theme.id} aria-hidden="true">
        <span className={styles.swatches}>
          {swatches.map(token => (
            <span key={token} style={{ background: `var(--${token})` }} />
          ))}
        </span>
        {selected && <span className={styles.check}><IconCheck size={15} stroke={3} /></span>}
      </span>
      <span className={styles.name}>{theme.name}</span>
    </button>
  );
}

export default memo(Palette);
