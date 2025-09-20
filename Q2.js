document.addEventListener("DOMContentLoaded", () => {
    if (!Array.isArray(window.data) || window.data.length === 0) {
        console.error("Dữ liệu chưa được load hoặc rỗng!");
        return;
    }

    console.log("Dữ liệu đã load:", window.data);

    const {
        top,
        right,
        bottom,
        left
    } = {
        top: 40,
        right: 150,
        bottom: 50,
        left: 150
    };
    const width = 900,
        height = 300;

    const aggregatedData = Array.from(
        window.data.reduce((acc, item) => {
            const groupName = `[${item["Mã nhóm hàng"]}] ${item["Tên nhóm hàng"]}`;
            const existing = acc.get(groupName) || {
                "Nhóm hàng": groupName,
                "Thành tiền": 0,
                "SL": 0
            };
            existing["Thành tiền"] += parseFloat(item["Thành tiền"]) || 0;
            existing["SL"] += parseFloat(item["SL"]) || 0;
            return acc.set(groupName, existing);
        }, new Map()).values()
    ).sort((a, b) => b["Thành tiền"] - a["Thành tiền"]);

    const svg = d3.select("#Q2")
        .append("svg")
        .attr("width", width + left + right)
        .attr("height", height + top + bottom);

    const chart = svg.append("g")
        .attr("transform", `translate(${left},${top})`);

    const x = d3.scaleLinear()
    .domain([0, 2_000_000_000]) 
    .range([0, width]);

    const y = d3.scaleBand()
        .domain(aggregatedData.map(d => d["Nhóm hàng"]))
        .range([0, height])
        .padding(0.2);

    const colorScale = d3.scaleOrdinal(d3.schemeTableau10);

    const tooltip = d3.select("body").append("div")
        .attr("class", "tooltip")
        .style("opacity", 0);

    const bars = chart.selectAll(".bar")
        .data(aggregatedData)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", 0)
        .attr("y", d => y(d["Nhóm hàng"]))
        .attr("width", d => x(d["Thành tiền"]))
        .attr("height", y.bandwidth())
        .attr("fill", d => colorScale(d["Nhóm hàng"]))
        .on("mouseover", (event, d) => {
            tooltip.transition().duration(200).style("opacity", 0.9);
            tooltip.html(`
                <p><strong>Nhóm hàng:</strong> ${d["Nhóm hàng"]}</p>
                <p><strong>Doanh số bán:</strong> ${(d["Thành tiền"] / 1_000_000).toFixed(0)} triệu VND</p>
                <p><strong>Số lượng bán:</strong> ${d["SL"]} SKUs</p>
            `).style("left", `${event.pageX + 5}px`).style("top", `${event.pageY - 28}px`);
        })
        .on("mouseout", () => {
            tooltip.transition().duration(500).style("opacity", 0);
        })
        .on("click", function() {
            d3.select(this).attr("opacity", d3.select(this).attr("opacity") === "1" ? 0.3 : 1);
        });

    chart.selectAll(".label")
    .data(aggregatedData)
    .enter()
    .append("text")
    .attr("class", "label")
    .attr("x", d => x(d["Thành tiền"]) + 5)
    .attr("y", d => y(d["Nhóm hàng"]) + y.bandwidth() / 2)
    .attr("dy", ".35em")
    .text(d => {
        const valueInMillions = d["Thành tiền"] / 1_000_000;
        return `${valueInMillions.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })} triệu VND`;
    })
    .style("font-size", "11px");

    chart.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x).tickFormat(d => `${(d / 1_000_000).toFixed(0)}M`).ticks(20));

    chart.append("g")
        .call(d3.axisLeft(y))
        .selectAll("text");

    d3.selectAll(".axis text").style("font-size", "11px");
    d3.selectAll(".label").style("font-size", "11px");

    tooltip.style("position", "absolute")
        .style("background", "#fff")
        .style("border", "1px solid #ccc")
        .style("padding", "10px")
        .style("pointer-events", "none")
        .style("text-align", "left")
        .style("font-size", "11px");
});