export type Find = { id: string; year: string; title: string; place: string; color: string; ink: string };

// In the order of the page. Each find keeps its colour in the index, in its section and in the room.
export const finds: readonly Find[] = [
  { id: "paquime", year: "1566", title: "A witness at Paquimé", place: "Northern Mexico", color: "#fff", ink: "#14130f" },
  { id: "gascons", year: "1598", title: "“On the grounds of poor health”", place: "Aragon", color: "#ffe14d", ink: "#14130f" },
  { id: "marchena", year: "1620", title: "“I am the one who ordains you”", place: "Marchena", color: "#5a1f50", ink: "#fff" },
  { id: "lima", year: "1686", title: "Can an abbess have a past?", place: "Lima", color: "#b3123a", ink: "#fff" },
  { id: "cartagena", year: "c. 1707", title: "The poem the insects ate", place: "Cartagena de Indias", color: "#f7a8b8", ink: "#14130f" },
  { id: "storm", year: "1722", title: "Two disasters, one storm?", place: "Tenerife to Huelva", color: "#0b5563", ink: "#fff" },
  { id: "agadir", year: "1731", title: "How a storm became an earthquake", place: "Agadir", color: "#f2492e", ink: "#14130f" },
  { id: "rings", year: "Prehistory", title: "Two rings you can only see from the air", place: "Province of Zamora", color: "#9fd07a", ink: "#14130f" },
  { id: "kushan", year: "2nd century", title: "The Moon and the Sun on a Kushan coin", place: "Kushan Empire", color: "#f0b93a", ink: "#14130f" },
];
