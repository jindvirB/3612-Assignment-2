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
                    throw new Error("fetch to " + url + " failed")
                }
            } catch(err) {
                //do something with error
            }
        }
        // renderBrowse(products)
        // renderCategory(products)
        // other views might need own renderers to set up but happen outside of this async
        // no product info at first
    })();

    const home = document.querySelector("#home")
    const browse = document.querySelector("#browse")
    const category = document.querySelector("#category")
    const about = document.querySelector("#about")
    const cart = document.querySelector("#cart")
    //const singleProduct = document.querySelector("#singleproduct")


    //handle view switching
    document.querySelectorAll(".homeSwitcher").forEach(element => element.addEventListener("click", () => viewChange(home)))
    document.querySelectorAll(".browseSwitcher").forEach(element => element.addEventListener("click", () => viewChange(browse)))
    document.querySelectorAll(".categorySwitcher").forEach(element => element.addEventListener("click", () => viewChange(category)))
    document.querySelectorAll(".aboutSwitcher").forEach(element => element.addEventListener("click", () => viewChange(about)))
    document.querySelectorAll(".cartSwitcher").forEach(element => element.addEventListener("click", () => viewChange(cart)))
    //document.querySelector(".singleProductSwitcher").addEventListener("click", () => viewChange(singleProduct))

    function viewChange(selected) {
        //hide all views
        home.classList.add("hidden")
        browse.classList.add("hidden")
        category.classList.add("hidden")
        about.classList.add("hidden")
        cart.classList.add("hidden")
        //singleProduct.classList.add("hidden")
        
        //show selected view
        selected.classList.remove("hidden")
    }
});