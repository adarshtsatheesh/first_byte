import './globals.css';
import {Press_Start_2P,Space_Grotesk,JetBrains_Mono} from 'next/font/google';
const px=Press_Start_2P({weight:'400',subsets:['latin'],variable:'--px'});
const sans=Space_Grotesk({subsets:['latin'],variable:'--sans'});
const mono=JetBrains_Mono({subsets:['latin'],variable:'--mono'});
export const metadata={title:'First Byte',description:'First Byte — presented by Beyond'};
export default function L({children}){return <html lang="en"><body className={`${px.variable} ${sans.variable} ${mono.variable}`}>
<div className="scan"/>{children}</body></html>}
