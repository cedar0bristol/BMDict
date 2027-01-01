let r = {
    "loadIt" : function() {
	r.radSelect = document.getElementById("radSelect");
	r.rads = document.getElementById("rads");
	r.radIndex = r.rads.innerText;
	r.loadRads();
    },
    "loadRads" : function() {
	let radList = "";
	const lim = r.radIndex.length;
	console.log("length is " + lim);
	for(let i = 0; i < lim; i++) {
	    const cur = r.radIndex[i];
	    if (cur == "$" && (i+2 < lim) && r.isKanji(r.radIndex[i+2])){
		radList += r.radIndex[i+2];
		console.log("index = " + (i + 2) + " " + r.radIndex[i+2] + " " + r.radIndex.charCodeAt(i+2));
	    }
	}
	r.radSelect.innerHTML = `<pre>${radList}</pre>`;
	if (radList.length <= 0) {
	    radList.innerText = "none found";
	}
	else {
	    console.log("rad list is " + radList);
	    console.log("rad list length " + radList.length);
	}
    },
    "isKanji" : function(x) {
	const x1 = x.charCodeAt(0);
	return (x1 >= 0x3400 && x1 <= 0x4dbf) || (x1 >= 0x4e00 && x1 <= 0x9faf);
    }
}

window.onload = r.loadIt;
