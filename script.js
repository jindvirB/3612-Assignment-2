document.addEventListener("DOMContentLoaded", () => {
    //get product data
    (async function getProducts() {
        let products = JSON.parse(localStorage.getItem("products"))
        if (!products) {
            try {
                const resp = await fetch("https://dummyjson.com/products?limit=100")
                if (resp.ok) {
                    const data = await resp.json()
                    products = data.products
                    localStorage.setItem("products", JSON.stringify(products))
                } else {
                    throw new Error("fetch failed")
                }
            } catch(err) {
                //do something with error
                console.log("error during fetch")
            }
        }
        renderBrowse(products)
        renderCategory(products)
        // other views might need own renderers to set up but happen outside of this async
        // no product info at first
    })();

    function renderBrowse(products) {
        const productList = document.querySelector("#productList")
        productList.innerHTML=""
        const tmpProductCard = document.querySelector("#tmpProductCard")

        for (let prod of products) {
            //make clone of template
            const clone = tmpProductCard.content.cloneNode(true)
            //modify clone into new product card
            clone.querySelector("img").setAttribute("src", prod.thumbnail)
            clone.querySelector(".title").textContent = prod.title
            clone.querySelector(".price").textContent = prod.price
            //add new product card to list
            const card = clone.firstElementChild
            card.addEventListener("click", () => viewProduct(prod))
            //add event listener for button to add to cart
            productList.appendChild(card)
        }
    }

    function renderCategory(products) {
        const categories = new Set()

        for (let prod of products) {
            categories.add(prod.category)
        }

        const categoryList = document.querySelector("#categoryList")
        categoryList.innerHTML=""
        const tmpCategoryCard = document.querySelector("#tmpCategoryCard")

        for (let category of categories) {
            //make clone of template
            const clone = tmpCategoryCard.content.cloneNode(true)
            //modify clone into new category card
            const prod = products.find(p => p.category === category)
            const categoryImage = prod.thumbnail
            clone.querySelector("img").setAttribute("src", categoryImage)
            clone.querySelector("p").textContent = category
            //add new category card to list
            const card = clone.firstElementChild
            card.addEventListener("click", () => browseCategory(category))
            categoryList.appendChild(card)
        }
    }


    //handle view switching
    const homeView = document.querySelector("#home")
    const browseView = document.querySelector("#browse")
    const categoryView = document.querySelector("#category")
    const aboutView = document.querySelector("#about")
    const cartView = document.querySelector("#cart")
    const singleProductView = document.querySelector("#singleproduct")

    document.querySelectorAll(".homeSwitcher").forEach(element => element.addEventListener("click", () => viewChange(homeView)))
    document.querySelectorAll(".browseSwitcher").forEach(element => element.addEventListener("click", () => viewChange(browseView)))
    document.querySelectorAll(".categorySwitcher").forEach(element => element.addEventListener("click", () => viewChange(categoryView)))
    document.querySelectorAll(".aboutSwitcher").forEach(element => element.addEventListener("click", () => viewChange(aboutView)))
    document.querySelectorAll(".cartSwitcher").forEach(element => element.addEventListener("click", () => viewChange(cartView)))

    function viewChange(selected) {
        //hide all views
        homeView.classList.add("hidden")
        browseView.classList.add("hidden")
        categoryView.classList.add("hidden")
        aboutView.classList.add("hidden")
        cartView.classList.add("hidden")
        singleProductView.classList.add("hidden")
        
        //show selected view
        selected.classList.remove("hidden")
    }

    function viewProduct(product) {
        viewChange(singleProductView)
        //show product
    }

    function browseCategory(category) {
        viewChange(browseView)
        //add filter for selected category
    }
});