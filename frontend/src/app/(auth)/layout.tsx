import AppBar from '@/components/appbar'
import { roboto } from '../layout'
import PrimarySearchAppBar from '@/components/appbar'
import Category from '@/components/category'
import Footer from '@/components/footer/footer'

export default function AuthLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <html lang="en" className={roboto.variable}>
            <body>
                <PrimarySearchAppBar />
                <Category />
                <main>{children}</main>
                <Footer/>
            </body>
        </html>
    )
}