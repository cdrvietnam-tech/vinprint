export type FamilyRect=readonly[number,number,number,number];
export type ProductFamilyVisual={sourceWidth:number;sourceHeight:number;asset:string;rects:Record<"main"|"detail"|"application"|"surface"|"article"|"flowers",FamilyRect>};
// Approved image demos; text, prices and FAQ remain native and come from product data.
export const productFamilyVisuals={
  "tem-giay": {
    "sourceWidth": 819,
    "sourceHeight": 1920,
    "asset": "/images/product-family-tet/tem-giay.webp",
    "rects": {
      "main": [
        142,
        83,
        372,
        383
      ],
      "detail": [
        386,
        334,
        128,
        128
      ],
      "application": [
        143,
        624,
        323,
        181
      ],
      "surface": [
        477,
        624,
        327,
        181
      ],
      "article": [
        477,
        897,
        327,
        162
      ],
      "flowers": [
        589,
        1596,
        213,
        39
      ]
    }
  },
  "tem-nhua-chong-nuoc": {
    "sourceWidth": 1024,
    "sourceHeight": 1536,
    "asset": "/images/product-family-tet/tem-nhua-chong-nuoc.webp",
    "rects": {
      "main": [
        176,
        90,
        452,
        324
      ],
      "detail": [
        521,
        293,
        107,
        107
      ],
      "application": [
        176,
        558,
        400,
        186
      ],
      "surface": [
        586,
        558,
        414,
        186
      ],
      "article": [
        610,
        815,
        388,
        174
      ],
      "flowers": [
        737,
        1279,
        266,
        42
      ]
    }
  },
  "tem-nhua-trong": {
    "sourceWidth": 1024,
    "sourceHeight": 1536,
    "asset": "/images/product-family-tet/tem-nhua-trong.webp",
    "rects": {
      "main": [
        174,
        88,
        451,
        310
      ],
      "detail": [
        511,
        278,
        115,
        116
      ],
      "application": [
        174,
        537,
        407,
        192
      ],
      "surface": [
        595,
        537,
        409,
        192
      ],
      "article": [
        584,
        793,
        420,
        193
      ],
      "flowers": [
        737,
        1279,
        266,
        38
      ]
    }
  },
  "tem-bac": {
    "sourceWidth": 1024,
    "sourceHeight": 1536,
    "asset": "/images/product-family-tet/tem-bac.webp",
    "rects": {
      "main": [
        156,
        84,
        467,
        303
      ],
      "detail": [
        505,
        291,
        122,
        124
      ],
      "application": [
        161,
        522,
        412,
        171
      ],
      "surface": [
        583,
        522,
        417,
        171
      ],
      "article": [
        570,
        762,
        430,
        198
      ],
      "flowers": [
        737,
        1263,
        266,
        40
      ]
    }
  },
  "tem-vang": {
    "sourceWidth": 819,
    "sourceHeight": 1920,
    "asset": "/images/product-family-tet/tem-vang.webp",
    "rects": {
      "main": [
        142,
        80,
        357,
        371
      ],
      "detail": [
        389,
        333,
        120,
        120
      ],
      "application": [
        147,
        630,
        324,
        228
      ],
      "surface": [
        482,
        630,
        319,
        228
      ],
      "article": [
        462,
        938,
        339,
        148
      ],
      "flowers": [
        589,
        1588,
        213,
        39
      ]
    }
  },
  "tem-7-mau": {
    "sourceWidth": 1024,
    "sourceHeight": 1536,
    "asset": "/images/product-family-tet/tem-7-mau.webp",
    "rects": {
      "main": [
        163,
        90,
        449,
        335
      ],
      "detail": [
        506,
        316,
        108,
        112
      ],
      "application": [
        164,
        575,
        409,
        185
      ],
      "surface": [
        584,
        575,
        419,
        185
      ],
      "article": [
        545,
        831,
        458,
        140
      ],
      "flowers": [
        737,
        1282,
        266,
        35
      ]
    }
  },
  "tem-bao-hanh": {
    "sourceWidth": 1024,
    "sourceHeight": 1536,
    "asset": "/images/product-family-tet/tem-bao-hanh.webp",
    "rects": {
      "main": [
        174,
        90,
        457,
        332
      ],
      "detail": [
        523,
        292,
        110,
        111
      ],
      "application": [
        178,
        570,
        408,
        181
      ],
      "surface": [
        591,
        570,
        411,
        181
      ],
      "article": [
        571,
        824,
        430,
        147
      ],
      "flowers": [
        737,
        1285,
        266,
        37
      ]
    }
  },
  "tem-phu-san-pham": {
    "sourceWidth": 819,
    "sourceHeight": 1920,
    "asset": "/images/product-family-tet/tem-phu-san-pham.webp",
    "rects": {
      "main": [
        141,
        82,
        381,
        350
      ],
      "detail": [
        419,
        300,
        104,
        110
      ],
      "application": [
        145,
        581,
        327,
        202
      ],
      "surface": [
        482,
        581,
        323,
        202
      ],
      "article": [
        468,
        886,
        337,
        214
      ],
      "flowers": [
        589,
        1568,
        213,
        39
      ]
    }
  },
  "sticker-trang-tri": {
    "sourceWidth": 819,
    "sourceHeight": 1920,
    "asset": "/images/product-family-tet/sticker-trang-tri.webp",
    "rects": {
      "main": [
        136,
        82,
        380,
        351
      ],
      "detail": [
        407,
        308,
        109,
        115
      ],
      "application": [
        140,
        582,
        327,
        274
      ],
      "surface": [
        480,
        582,
        323,
        274
      ],
      "article": [
        465,
        951,
        338,
        164
      ],
      "flowers": [
        589,
        1595,
        213,
        38
      ]
    }
  }
} as const satisfies Record<string,ProductFamilyVisual>;
export function productFamilyVisual(slug:string):ProductFamilyVisual|undefined{return (productFamilyVisuals as Record<string,ProductFamilyVisual|undefined>)[slug];}
export function familyHeroFrame(v:ProductFamilyVisual):FamilyRect{const a=v.rects.main,b=v.rects.detail,x=Math.min(a[0],b[0]),y=Math.min(a[1],b[1]);return[x,y,Math.max(a[0]+a[2],b[0]+b[2])-x,Math.max(a[1]+a[3],b[1]+b[3])-y];}
