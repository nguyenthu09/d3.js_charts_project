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
        right: 40,
        bottom: 50,
        left: 50
    };
    const width = 900,
        height = 300;

    const aggregatedData = Array.from(
        window.data.reduce((acc, item) => {
            const month = new Date(item["Thời gian tạo đơn"]).toLocaleString('default', {
                month: '2-digit'
            });
            const existing = acc.get(month) || {
                "Tháng": month,
                "Thành tiền": 0,
                "SL": 0
            };
            existing["Thành tiền"] += parseFloat(item["Thành tiền"]) || 0;
            existing["SL"] += parseFloat(item["SL"]) || 0;
            return acc.set(month, existing);
        }, new Map()).values()
    ).sort((a, b) => a["Tháng"] - b["Tháng"]);

    const svg = d3.select("#Q3")
        .append("svg")
        .attr("width", width + left + right)
        .attr("height", height + top + bottom);

    const chart = svg.append("g")
        .attr("transform", `translate(${left},${top})`);

    const x = d3.scaleBand()
        .domain(aggregatedData.map(d => `Tháng ${d["Tháng"]}`))
        .range([0, width])
        .padding(0.2);

    const y = d3.scaleLinear()
    .domain([0, 800_000_000])
    .range([height, 0]);

    const colorScale = d3.scaleOrdinal(d3.schemeTableau10);

    const tooltip = d3.select("body").append("div")
        .attr("class", "tooltip")
        .style("opacity", 0)
        .style("position", "absolute")
        .style("background", "#fff")
        .style("border", "1px solid #ccc")
        .style("padding", "10px")
        .style("pointer-events", "none")
        .style("text-align", "left")
        .style("font-size", "11px");

    const bars = chart.selectAll(".bar")
        .data(aggregatedData)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", d => x(`Tháng ${d["Tháng"]}`))
        .attr("y", d => y(d["Thành tiền"]))
        .attr("width", x.bandwidth())
        .attr("height", d => height - y(d["Thành tiền"]))
        .attr("fill", d => colorScale(d["Tháng"]))
        .on("mouseover", (event, d) => {
            tooltip.transition().duration(200).style("opacity", 0.9);
            tooltip.html(`
                <p><strong>Tháng:</strong> ${d["Tháng"]}</p>
                <p><strong>Doanh số bán:</strong> ${(d["Thành tiền"] / 1_000_000).toFixed(0)} triệu VND</p>
                <p><strong>Số lượng bán:</strong> ${d["SL"]} SKUs</p>
        `).style("left", `${event.pageX + 5}px`).style("top", `${event.pageY - 28}px`);
        })
        .on("mouseout", () => tooltip.transition().duration(500).style("opacity", 0))
        .on("click", function() {
            d3.select(this).attr("opacity", d3.select(this).attr("opacity") === "1" ? 0.3 : 1);
        });

    chart.selectAll(".label")
        .data(aggregatedData)
        .enter()
        .append("text")
        .attr("class", "label")
        .attr("x", d => x(`Tháng ${d["Tháng"]}`) + x.bandwidth() / 2)
        .attr("y", d => y(d["Thành tiền"]) - 5)
        .attr("text-anchor", "middle")
        .text(d => `${(d["Thành tiền"] / 1_000_000).toLocaleString('en-US', 
            { minimumFractionDigits: 0, maximumFractionDigits: 0 })} triệu VND`);

    chart.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x));

    chart.append("g")
        .call(d3.axisLeft(y).tickFormat(d => `${(d / 1_000_000).toFixed(0)}M`));
    
    d3.selectAll(".axis text, .label").style("font-size", "11px");
});