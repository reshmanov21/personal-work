export interface RccDisclosures {
    score: number;
    disclosures: RccDisclosure[];
}

export interface RccDisclosure {
    name: string;
    used: number;
    required: number;
    hit: number;
}
