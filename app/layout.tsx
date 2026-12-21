import type { Metadata } from 'next'
export const metadata:Metadata={
 title:'Bus Savari · Overnight coaches',
 description:'Tour the cabin, choose your seats, save demo tickets and track your driver on Bus Savari.',
 icons:{ icon:'/mark.svg' }
}
export default function Layout({children}:{children:React.ReactNode}){
 return <html lang="en-IN"><head>
 <link rel="preload" as="image" href="/coach.png"/>
 <link rel="preload" as="image" href="/track.png"/>
 <link rel="stylesheet" href="/style.css"/>
 </head><body>{children}</body></html>
}
