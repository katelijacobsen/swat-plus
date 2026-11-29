'use client'
import Link from "next/link";
import { usePathname } from "next/navigation";

const Menu = () => {
    const pathname = usePathname()
    const activeHover = "underline underline-offset-6"

    return (<header className="fullbleed bg-amber-50 text-black py-2">
        <div className="flex justify-between items-center">
            <div className="w-14 aspect-square bg-amber-300">Logo her</div>
            <nav>
                <ul className="flex gap-12">
                    <Link href={"/"} className={pathname === "/" ? `${activeHover}` : ""} >Hjem</Link>
                    <Link href={"/Queue"} className={pathname === "/Queue" ? `${activeHover}` : ""} >Hjælpekø</Link>
                    <Link href={"/Calendar"} className={pathname === "/Calendar" ? `${activeHover}` : ""}>Kalender</Link>
                </ul>
            </nav>
            <div className="w-fit px-4 border-2 border-fuchsia-700 rounded-2xl">Role label</div>
        </div>
    </header>);
}

export default Menu;