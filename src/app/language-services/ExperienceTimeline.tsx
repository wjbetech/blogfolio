import { experienceItems } from "@/lib/experiencesData";
import styles from "./Services.module.css";

const byYear = Map.groupBy(experienceItems, item => item.yearLabel.slice(0, 4));

export default function ExperienceTimeline() {
  return (
    <div className={styles.timeline}>
      {Array.from(byYear, ([year, items]) => (
        <div key={year} className={styles.yearGroup}>
          <h3 className={styles.year}>{year}</h3>
          <ul className="space-y-5">
            {items.map(item => (
              <li key={item.client}>
                <p className="font-bold text-headline">
                  {item.client}{" "}
                  {item.yearLabel !== year && <span className="text-sm font-medium whitespace-nowrap text-link">{item.yearLabel}</span>}
                </p>
                <p className="text-paragraph mt-1 leading-relaxed">{item.description}</p>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
