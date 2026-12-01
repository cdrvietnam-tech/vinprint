"use client";
import {VisualSamples} from "./VisualProduct";
import {ADVERTISING_SAMPLES,advertisingQuote} from "../../lib/advertising";
import type {QuoteDraft} from "../../lib/quote-request";
export default function AdvertisingSamples({onQuote}:{onQuote:(draft:Partial<QuoteDraft>)=>void}){return <VisualSamples samples={ADVERTISING_SAMPLES} onSelect={sample=>onQuote(advertisingQuote(sample))}/>;}
