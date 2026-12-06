
import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";

import HeroSection from "../../components/customer/HeroSection";
import CategorySection from "../../components/customer/CategorySection";
import FeaturedCars from "../../components/customer/FeaturedCars";

function Home() {
    return (
        <>
            <Navbar />

            <main>
                <HeroSection />
                <CategorySection />
                <FeaturedCars />
            </main>

            <Footer />
        </>
    );
}

export default Home;
