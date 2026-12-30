import type { ComponentType } from "react";
import { Agadir } from "./agadir";
import { Cartagena } from "./cartagena";
import { Ethiopia } from "./ethiopia";
import { Gascons } from "./gascons";
import { Kushan } from "./kushan";
import { MuseumLabels } from "./labels";
import { Latacunga } from "./latacunga";
import { Lima } from "./lima";
import { Linz } from "./linz";
import { Lleida } from "./lleida";
import { Marchena } from "./marchena";
import { Paquime } from "./paquime";
import { ZamoraRings } from "./rings";
import { Storm } from "./storm";

/** The section of each find, by its id in lib/finds.ts. */
export const sections: Record<string, ComponentType> = {
  linz: Linz, labels: MuseumLabels, ethiopia: Ethiopia, marchena: Marchena, lima: Lima, gascons: Gascons, paquime: Paquime, kushan: Kushan,
  lleida: Lleida, latacunga: Latacunga, rings: ZamoraRings, cartagena: Cartagena, storm: Storm, agadir: Agadir,
};
