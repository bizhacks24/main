// Add Front-End Input Sanitization for User-Provided Data
export function escapeHTML(str) {
	return str.replace(/[&<>"']/g, (match) => {
	  const escape = {
		'&': '&amp;',
		'<': '&lt;',
		'>': '&gt;',
		'"': '&quot;',
		"'": '&#39;',
	  };
	  return escape[match];
	});
  }

export function pause(milliseconds) {
	var dt = new Date();
	while ((new Date()) - dt <= milliseconds) { /* Do nothing */ }
}


export const Slidex = () => {
	   
	const sidebar = document.getElementById("closed") // document.getElementsByClassName("closed")[0];   //document.querySelector('.closed');    
	const hamburgerIcon = document.querySelector('.fa-bars');

	sidebar.classList.toggle("closed")

}


export const toProperCase = (str) => {
  return str
    .toLowerCase()
    .replace(/(^\w|\s\w)/g, match => match.toUpperCase());
}
