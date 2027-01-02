// Verified additional scenes from the catalogue provider, appended after existing indices.
export const extras = {
  "ig-165067": [
    "https://images.igdb.com/igdb/image/upload/t_1080p/sctj9d.jpg",
    "https://images.igdb.com/igdb/image/upload/t_1080p/sctj9g.jpg"
  ],
  "ig-18320": [
    "https://images.igdb.com/igdb/image/upload/t_1080p/sctjas.jpg",
    "https://images.igdb.com/igdb/image/upload/t_1080p/sctjat.jpg"
  ],
  "ig-302156": [
    "https://images.igdb.com/igdb/image/upload/t_1080p/sctoeb.jpg",
    "https://images.igdb.com/igdb/image/upload/t_1080p/sctoec.jpg",
    "https://images.igdb.com/igdb/image/upload/t_1080p/scubkf.jpg",
    "https://images.igdb.com/igdb/image/upload/t_1080p/scubki.jpg"
  ],
  "ig-19545": [
    "https://images.igdb.com/igdb/image/upload/t_1080p/scswd9.jpg"
  ],
  "ig-28204": [
    "https://images.igdb.com/igdb/image/upload/t_1080p/sctj8x.jpg",
    "https://images.igdb.com/igdb/image/upload/t_1080p/sctj8y.jpg"
  ],
  "ig-27316": [
    "https://images.igdb.com/igdb/image/upload/t_1080p/sc5jtd.jpg",
    "https://images.igdb.com/igdb/image/upload/t_1080p/gpv5xlyade0lpkq9kmes.jpg"
  ]
};
export const withReviewedScenes = (id, urls) => [...new Set([...urls, ...(extras[id] || [])])];
