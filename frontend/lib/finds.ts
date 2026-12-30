export type Find = { id: string; year: string; title: string; place: string; color: string; ink: string };

// The latest first. This is the order of the page, of the archive and of the row of years in the room.
// Each find keeps its colour in the index, in its section and in the room.
// To take a find to the archive, or to bring it back, move its line from one list to the other.
export const front: readonly Find[] = [
  { id: "linz", year: "1940", title: "The painting bought for Hitler’s museum", place: "Berlin to Madrid", color: "#3f5166", ink: "#fff" },
  { id: "labels", year: "Undated", title: "Four labels that said “unknown”", place: "Soissons, New York, London", color: "#d8cdb8", ink: "#14130f" },
  { id: "ethiopia", year: "1976", title: "Seven books from Ethiopia", place: "Ethiopia to the United States", color: "#0b7a4b", ink: "#fff" },
  { id: "marchena", year: "1620", title: "“I am the one who ordains you”", place: "Marchena", color: "#5a1f50", ink: "#fff" },
  { id: "lima", year: "1686", title: "Can an abbess have a past?", place: "Lima", color: "#b3123a", ink: "#fff" },
  { id: "gascons", year: "1598", title: "“On the grounds of poor health”", place: "Aragon", color: "#ffe14d", ink: "#14130f" },
  { id: "paquime", year: "1566", title: "A witness at Paquimé", place: "Northern Mexico", color: "#fff", ink: "#14130f" },
  { id: "kushan", year: "2nd century", title: "The Moon and the Sun on a Kushan coin", place: "Kushan Empire", color: "#f0b93a", ink: "#14130f" },
];

export const archive: readonly Find[] = [
  { id: "lleida", year: "1490", title: "The only known copy, twice", place: "Lleida, Zaragoza, London", color: "#a8d3f2", ink: "#14130f" },
  { id: "latacunga", year: "1698", title: "The man who dug out his friend", place: "Latacunga", color: "#8a4527", ink: "#fff" },
  { id: "rings", year: "Prehistory", title: "Two rings you can only see from the air", place: "Province of Zamora", color: "#9fd07a", ink: "#14130f" },
  { id: "cartagena", year: "c. 1707", title: "The poem the insects ate", place: "Cartagena de Indias", color: "#f7a8b8", ink: "#14130f" },
  { id: "storm", year: "1722", title: "Two disasters, one storm?", place: "Tenerife to Huelva", color: "#0b5563", ink: "#fff" },
  { id: "agadir", year: "1731", title: "How a storm became an earthquake", place: "Agadir", color: "#f2492e", ink: "#14130f" },
];

export const finds: readonly Find[] = [...front, ...archive];
export const inArchive = (id: string | null) => archive.some(find => find.id === id);

const numbers = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen", "Twenty"];
export const count = (list: readonly unknown[]) => numbers[list.length] ?? String(list.length);
