import {notFound} from "next/navigation";
import DeskCalendarPage from "../../components/storefront/DeskCalendarPage";
import {CALENDAR_SAMPLES,calendarBySlug} from "../../lib/desk-calendars";
import {calendarMetadata,calendarStructuredData} from "../../lib/desk-calendar-seo";
export function generateStaticParams(){return CALENDAR_SAMPLES.map(s=>({slug:s.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params,sample=calendarBySlug[slug];return sample?calendarMetadata(sample):{};}
export default async function Page({params}:{params:Promise<{slug:string}>}){const {slug}=await params,sample=calendarBySlug[slug];if(!sample)notFound();return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(calendarStructuredData(sample)).replace(/</g,"\\u003c")}}/><DeskCalendarPage key={sample.slug} sample={sample}/></>;}
