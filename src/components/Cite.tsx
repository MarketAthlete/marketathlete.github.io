import { readOn, type Said } from "@/data/said";
import { site } from "@/data/site";
import { longDate } from "@/util/dates";

/* Where a line was said, when, and the day it was read there. Every one of Erkan's lines carries this. */
export default function Cite({ s }: { s: Said }) {
  return (
    <span className="cite">
      <a href={s.href} rel="noopener noreferrer">
        {s.where}
      </a>
      {s.when ? `, ${longDate(s.when)}` : ""}. <span className="cite-read">{`${site.ui.read} ${longDate(readOn)}`}</span>
    </span>
  );
}
