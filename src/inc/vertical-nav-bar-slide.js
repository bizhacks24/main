

	const Slide = () => {

			 let arrow = window.document.querySelectorAll(".fa-chevron-down");

			for (var i = 0; i < arrow.length; i++) {
				arrow[i].addEventListener("click", (e)=>{
					let arrowParent = e.target.parentElement.parentElement;//selecting main parent of arrow
					arrowParent.classList.toggle("showMenu");
				});
			}

			let sidebar = document.getElementsByClassName("closed")[0];
			let sidebarBtn = document.querySelector(".fa-bars");
			
			sidebarBtn.addEventListener("click", ()=>{
				sidebar.classList.toggle("closed");
			});
 
}


export default Slide;
	