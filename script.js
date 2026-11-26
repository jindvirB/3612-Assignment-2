document.addEventListener("DOMContentLoaded", () => {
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