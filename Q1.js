document.addEventListener("DOMContentLoaded", () => {
    if (!window.data?.length) {
        console.error("Dữ liệu chưa được load hoặc rỗng!");
        return;
    }

    console.log("Dữ liệu đã load:", window.data);

    const margin = { top: 40, right: 200, bottom: 50, left: 250 },
        width = 700,
        height = 400;

    // Sử dụng Map để gom nhóm dữ liệu 
    const aggregatedDataMap = new Map();
    window.data.forEach(d => {
        const itemKey = `[${d["Mã mặt hàng"]}] ${d["Tên mặt hàng"]}`;
        const existing = aggregatedDataMap.get(itemKey) || {
            "Mặt hàng": itemKey,
            "Nhóm hàng": `[${d["Mã nhóm hàng"]}] ${d["Tên nhóm hàng"]}`,
            "Thành tiền": 0,
            "SL": 0
        };
        existing["Thành tiền"] += parseFloat(d["Thành tiền"]) || 0;
        existing["SL"] += parseFloat(d["SL"]) || 0;
        aggregatedDataMap.set(itemKey, existing);
    });
    
    const aggregatedData = Array.from(aggregatedDataMap.values()).sort((a, b) => b["Thành tiền"] - a["Thành tiền"]);

    const svg = d3.select("#Q1")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);

    const chart = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3.scaleLinear()
        .domain([0, 700_000_000])
        .range([0, width]);

    const y = d3.scaleBand()
        .domain(aggregatedData.map(d => d["Mặt hàng"]))
        .range([0, height])
        .padding(0.2);

    const colorScale = d3.scaleOrdinal(d3.schemeTableau10);

    // Tạo thanh biểu đồ và các nhãn 
    chart.selectAll(".bar-group")
        .data(aggregatedData)
        .enter()
        .append("g")
        .attr("class", "bar-group")
        .attr("transform", d => `translate(0,${y(d["Mặt hàng"])})`)
        .call(g => g.append("rect")
            .attr("class", "bar")
            .attr("width", d => x(d["Thành tiền"]))
            .attr("height", y.bandwidth())
            .attr("fill", d => colorScale(d["Nhóm hàng"]))
            .on("mouseover", function (event, d) {
                tooltip.transition().duration(200).style("opacity", .9);
                tooltip.html(`
                    <strong>Mặt hàng:</strong> ${d["Mặt hàng"]}<br>
                    <strong>Nhóm hàng:</strong> ${d["Nhóm hàng"]}<br>
                    <strong>Doanh số bán:</strong> ${(d["Thành tiền"] / 1_000_000).toFixed(0)} triệu VND<br>
                    <strong>Số lượng bán:</strong> ${d["SL"]} SKUs
                `)
                .style("left", `${event.pageX + 5}px`)
                .style("top", `${event.pageY - 28}px`);
            })
            .on("mouseout", () => tooltip.transition().duration(500).style("opacity", 0)))
        .call(g => g.append("text")
            .attr("class", "label")
            .attr("x", d => x(d["Thành tiền"]) + 5)
            .attr("y", y.bandwidth() / 2)
            .attr("dy", ".35em")
            .text(d => `${(d["Thành tiền"] / 1_000_000).toFixed(0)} triệu VND`)
            .style("font-size", "11px"));

    // Tinh gọn trục
    chart.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x).tickFormat(d => `${(d / 1_000_000).toFixed(0)}M`).ticks(7))
        .style("font-size", "11px");

    chart.append("g")
        .call(d3.axisLeft(y))
        .selectAll("text")
        .style("font-size", "11px")
        .style("text-anchor", "end");

    // Tạo chú thích (legend)
    const legend = svg.append("g")
        .attr("transform", `translate(${width + margin.left + 30},${margin.top})`)
        .selectAll(".legend-item")
        .data(colorScale.domain())
        .enter()
        .append("g")
        .attr("class", "legend-item")
        .attr("transform", (d, i) => `translate(0, ${i * 20})`);
    
    legend.append("rect")
        .attr("width", 10)
        .attr("height", 10)
        .attr("fill", colorScale);
    
    legend.append("text")
        .attr("x", 15)
        .attr("y", 9)
        .text(d => d)
        .style("font-size", "11px");

    const tooltip = d3.select("body").append("div")
        .attr("class", "tooltip")
        .style("opacity", 0)
        .style("position", "absolute")
        .style("background", "#fff")
        .style("border", "1px solid #ccc")
        .style("padding", "10px")
        .style("pointer-events", "none")
        .style("text-align", "left");
});