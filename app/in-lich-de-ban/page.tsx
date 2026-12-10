import DeskCalendarPage from "../components/storefront/DeskCalendarPage";
import {calendarMetadata,calendarStructuredData} from "../lib/desk-calendar-seo";
export const metadata=calendarMetadata();
export default function Page(){return <><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(calendarStructuredData()).replace(/</g,"\\u003c")}}/><DeskCalendarPage key="all"/></>;}
