document.addEventListener("DOMContentLoaded", () => {
    if (!Array.isArray(window.data) || window.data.length === 0) {
        console.error("Dữ liệu chưa được load hoặc rỗng!");
        return;
    }

    console.log("Dữ liệu đã load:", window.data);

    const {top, right, bottom, left
    } = {
        top: 40, right: 40, bottom: 50, left: 50
    };
    const width = 1000,
        height = 350;

    const aggregatedData = Array.from(
        window.data.reduce((acc, item) => {
            const date = new Date(item["Thời gian tạo đơn"]);
            const dayOfMonth = `Ngày ${date.getDate().toString().padStart(2, '0')}`;
            const existing = acc.get(dayOfMonth) || {
                "Ngày trong tháng": dayOfMonth,
                "Thành tiền": 0,
                "SL": 0,
                "Ngày tạo đơn": new Set()
            };
            existing["Thành tiền"] += parseFloat(item["Thành tiền"]) || 0;
            existing["SL"] += parseFloat(item["SL"]) || 0;
            existing["Ngày tạo đơn"].add(date.toISOString().split('T')[0]);
            return acc.set(dayOfMonth, existing);
        }, new Map()).values()
    ).map(d => ({
        ...d,
        "Doanh số bán TB": d["Thành tiền"] / d["Ngày tạo đơn"].size,
        "Số lượng bán TB": d["SL"] / d["Ngày tạo đơn"].size
    })).sort((a, b) => {
        const dayA = parseInt(a["Ngày trong tháng"].split(' ')[1]);
        const dayB = parseInt(b["Ngày trong tháng"].split(' ')[1]);
        return dayA - dayB;
    });

    const svg = d3.select("#Q5")
        .append("svg")
        .attr("width", width + left + right)
        .attr("height", height + top + bottom);

    const chart = svg.append("g")
        .attr("transform", `translate(${left},${top})`);

    const x = d3.scaleBand()
        .domain(aggregatedData.map(d => d["Ngày trong tháng"]))
        .range([0, width])
        .padding(0.2);

    const y = d3.scaleLinear()
        .domain([0, 15_000_000])
        .range([height, 0]);

    const colorScale = d3.scaleOrdinal(d3.schemeTableau10);

    const tooltip = d3.select("body").append("div")
        .attr("class", "tooltip")
        .style("opacity", 0);

    const bars = chart.selectAll(".bar")
        .data(aggregatedData)
        .enter()
        .append("rect")
        .attr("class", "bar")
        .attr("x", d => x(d["Ngày trong tháng"]))
        .attr("y", d => y(d["Doanh số bán TB"]))
        .attr("width", x.bandwidth())
        .attr("height", d => height - y(d["Doanh số bán TB"]))
        .attr("fill", d => colorScale(d["Ngày trong tháng"]))
        .on("mouseover", (event, d) => {
            tooltip.transition().duration(200).style("opacity", 0.9);
            tooltip.html(`
                <p><strong>${d["Ngày trong tháng"]}</strong></p>
                <p><strong>Doanh số bán TB:</strong> ${(d["Doanh số bán TB"] / 1_000_000).toLocaleString('en-US', 
                    { minimumFractionDigits: 1, maximumFractionDigits: 1 })} triệu VND</p>
                <p><strong>Số lượng bán TB:</strong> ${d["Số lượng bán TB"].toLocaleString('en-US', 
                    { minimumFractionDigits: 0, maximumFractionDigits: 0 })} SKUs</p>
            `).style("left", `${event.pageX + 5}px`).style("top", `${event.pageY - 28}px`);
        })
        .on("mouseout", () => tooltip.transition().duration(500).style("opacity", 0))
        .on("click", function() {
            const isOpaque = d3.select(this).attr("opacity") === "1";
            bars.attr("opacity", isOpaque ? 0.3 : 1);
            d3.select(this).attr("opacity", 1);
        });

    chart.selectAll(".label")
        .data(aggregatedData)
        .enter()
        .append("text")
        .attr("class", "label")
        .attr("x", d => x(d["Ngày trong tháng"]) + x.bandwidth() / 2)
        .attr("y", d => y(d["Doanh số bán TB"]) - 5)
        .attr("text-anchor", "middle")
        .text(d => `${(d["Doanh số bán TB"] / 1_000_000).toLocaleString('en-US', 
            { minimumFractionDigits: 1, maximumFractionDigits: 1 })} tr`);

    chart.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(x))
        .selectAll("text")
        .style("text-anchor", "end")
        .attr("dx", "-0.8em")
        .attr("dy", "0.15em")
        .attr("transform", "rotate(-45)");

    chart.append("g")
    .call(d3.axisLeft(y)
        .tickFormat(d => `${(d / 1_000_000).toFixed(0)}M`)
        .ticks(15) )
    .style("font-size", "11px");

    d3.selectAll(".axis text, .label").style("font-size", "11px");

    tooltip.style("position", "absolute")
        .style("background", "#fff")
        .style("border", "1px solid #ccc")
        .style("padding", "10px")
        .style("pointer-events", "none")
        .style("text-align", "left");
});