/**
 * KOPI MANTEN - REAL DATA ENGINE
 * Source: Kopi manten.docx
 */

const KOPI_MANTEN_DB = {
    metadata: {
        version: "1.2.0",
        timezone: "Asia/Jakarta",
        currency: "IDR",
        tagline: "Coffee & Couple",
        ig: "@kopimanten.id"
    },

    categories: [
        { id: 1, name: "Based Coffee", slug: "coffee" },
        { id: 2, name: "Based Tea & Choco", slug: "non-coffee" },
        { id: 3, name: "Calon Manten Series", slug: "single-serve" },
        { id: 4, name: "Snacks", slug: "food" }
    ],

    products: [
        // Based Coffee
        {
            id: "p1",
            category_id: 1,
            name: "Kopi Samawa",
            description: "Espresso + Full Cream + Creamer. Perpaduan harmonis yang melengkapi hari.",
            options: [
                { size: "250ml", price: 20000 },
                { size: "500ml", price: 45000 },
                { size: "1000ml", price: 85000 }
            ],
            image: "assets/images/image2.png" 
        },
        {
            id: "p2",
            category_id: 1,
            name: "Kopi Kado",
            description: "Espresso + Creamer + Avocado. Kejutan rasa di setiap tegukan.",
            options: [
                { size: "250ml", price: 20000 },
                { size: "500ml", price: 45000 },
                { size: "1000ml", price: 85000 }
            ],
            image: "assets/images/image4.png"
        },
        {
            id: "p3",
            category_id: 1,
            name: "Kopi Susu Aren Manten",
            description: "Kopi susu klasik dengan gula aren premium.",
            options: [
                { size: "250ml", price: 20000 },
                { size: "500ml", price: 45000 },
                { size: "1000ml", price: 85000 }
            ],
            image: "assets/images/image3.png"
        },
        // Based Tea & Choco
        {
            id: "p4",
            category_id: 2,
            name: "Mapag Tea",
            description: "Thai Tea + Milk. Kesegaran yang menyambut.",
            options: [
                { size: "250ml", price: 20000 },
                { size: "500ml", price: 40000 },
                { size: "1000ml", price: 75000 }
            ],
            image: "assets/images/image2.png"
        },
        {
            id: "p5",
            category_id: 2,
            name: "Choco Ijab Qabul",
            description: "Chocolate + Fresh Milk. Janji manis rasa cokelat kental.",
            options: [
                { size: "250ml", price: 20000 },
                { size: "500ml", price: 45000 },
                { size: "1000ml", price: 85000 }
            ],
            image: "assets/images/image2.png"
        },
        {
            id: "p6",
            category_id: 2,
            name: "Mahar Matcha",
            description: "Matcha Harmonis. Persembahan rasa matcha premium.",
            options: [
                { size: "250ml", price: 20000 },
                { size: "500ml", price: 45000 },
                { size: "1000ml", price: 85000 }
            ],
            image: "assets/images/image3.png"
        },
        // Calon Manten Series
        {
            id: "p7",
            category_id: 3,
            name: "Moka Win",
            description: "Coklat + Espresso. Kemenangan rasa moka sesungguhnya.",
            options: [{ size: "Cup", price: 22000 }],
            image: "assets/images/image1.png"
        },
        {
            id: "p8",
            category_id: 3,
            name: "Teh K.U.A",
            description: "Thai Tea Creamy. Kelembutan rasa yang sah.",
            options: [{ size: "Cup", price: 18000 }],
            image: "assets/images/image1.png"
        },
        // Food
        {
            id: "p9",
            category_id: 4,
            name: "Kebab Mini",
            description: "Camilan praktis isi daging premium.",
            options: [{ size: "Portion", price: 15000 }],
            image: "assets/images/image1.png"
        },
        {
            id: "p10",
            category_id: 4,
            name: "Donut Glazzy",
            description: "Donat lembut dengan berbagai pilihan topping.",
            options: [{ size: "1 Pcs", price: 10000 }],
            image: "assets/images/image1.png"
        }
    ],

    outlets: [
        {
            id: "ot1",
            name: "Kopi Manten - Solo (Pusat)",
            address: "Jl. Teuku Umar No.10, Keprabon, Solo",
            lat: -7.5684,
            lng: 110.8243,
            is_active: true,
            stock: { "p1": 99, "p2": 99, "p3": 99, "p4": 99, "p5": 99, "p6": 99, "p7": 99, "p8": 99, "p9": 99, "p10": 99 }
        }
    ]
};

class KopiMantenEngine {
    constructor(userLat = -7.5600, userLng = 110.8200) {
        this.userLocation = { lat: userLat, lng: userLng };
    }

    calculateDistance(lat2, lon2) {
        const lat1 = this.userLocation.lat;
        const lon1 = this.userLocation.lng;
        const R = 6371;
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }

    getNearbyOutlets(radiusKm = 20) {
        return KOPI_MANTEN_DB.outlets
            .map(o => ({ ...o, distance: this.calculateDistance(o.lat, o.lng) }))
            .filter(o => o.distance <= radiusKm)
            .sort((a, b) => a.distance - b.distance);
    }

    calculatePricing(items) {
        let subtotal = 0;
        const now = new Date();
        const isFriday = now.toLocaleDateString('id-ID', { weekday: 'long', timeZone: 'Asia/Jakarta' }) === 'Jumat';
        
        items.forEach(item => {
            const product = KOPI_MANTEN_DB.products.find(p => p.id === item.product_id);
            const option = product.options.find(o => o.size === item.size) || product.options[0];
            subtotal += option.price * item.qty;
        });

        let discount = 0;
        if (isFriday) {
            items.forEach(item => {
                const product = KOPI_MANTEN_DB.products.find(p => p.id === item.product_id);
                if (product.category_id === 1) { // Based Coffee only
                    const option = product.options.find(o => o.size === item.size) || product.options[0];
                    discount += (option.price * item.qty) * 0.20;
                }
            });
        }

        const net = subtotal - discount;
        return {
            subtotal,
            discount_applied: discount,
            net_amount: net,
            points_earned: Math.floor(net / 1000),
            is_promo_active: isFriday,
            promo_name: isFriday ? "Jumat Barokah (20%)" : null
        };
    }
}
