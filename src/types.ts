export interface FindingTips {
  whereToLook: string;
  whatToLookFor: string;
  bestTime: string;
}

export interface Reptile {
  name: string;
  description: string;
  findingTips: FindingTips;
}

export interface Ecosystem {
  name: string;
  description: string;
  reptiles: Reptile[];
}

export interface LocationData {
  location: string;
  ecosystems: Ecosystem[];
}
