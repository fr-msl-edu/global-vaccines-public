import fs from "node:fs";
import path from "node:path";

import { PublicExplorer } from "@/components/PublicExplorer";
import type { EntitySeriesPayload, MatrixPayload, MetaPayload } from "@/lib/types";

export default function HomePage() {
  const dataDir = path.join(process.cwd(), "public", "data");
  const meta = JSON.parse(
    fs.readFileSync(path.join(dataDir, "meta.json"), "utf-8"),
  ) as MetaPayload;
  const world = JSON.parse(
    fs.readFileSync(path.join(dataDir, "series", `${meta.worldEntityId}.json`), "utf-8"),
  ) as EntitySeriesPayload;
  const initialCountry = JSON.parse(
    fs.readFileSync(path.join(dataDir, "series", "USA.json"), "utf-8"),
  ) as EntitySeriesPayload;
  const initialMatrixDtp3 = JSON.parse(
    fs.readFileSync(path.join(dataDir, "matrix", "DTP3.json"), "utf-8"),
  ) as MatrixPayload;

  return (
    <PublicExplorer
      meta={meta}
      world={world}
      initialCountry={initialCountry}
      initialMatrixDtp3={initialMatrixDtp3}
    />
  );
}
