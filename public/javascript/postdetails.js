
let small_images=document.querySelectorAll(".small-boxes .small-box img")
let main_image=document.querySelector(".main-image-box img")

small_images.forEach((small_image)=>{

    /*if a small-image is clicked the src of main_image should change to src of small-image 
    main_image.src should become small_image.src */

    small_image.addEventListener("click",()=>{
        main_image.src=small_image.src
    })
    
})

