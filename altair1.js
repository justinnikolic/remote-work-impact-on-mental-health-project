d3.csv("Impact_of_Remote_Work_on_Mental_Health.csv").then(function (data) {
    // Preprocessing the data
    const jobRoleData = d3.rollups(
        data,
        v => ({
            Count_High: v.filter(d => d.Stress_Level === "High").length,
            Count_Medium: v.filter(d => d.Stress_Level === "Medium").length,
            Count_Low: v.filter(d => d.Stress_Level === "Low").length,
        }),
        d => d.Job_Role
    ).map(([jobRole, counts]) => ({
        Job_Role: jobRole,
        Count_High: counts.Count_High,
        Count_Medium: counts.Count_Medium,
        Count_Low: counts.Count_Low,
    }));

    // Setting up dimensions and margins
    const margin = { top: 50, right: 150, bottom: 100, left: 200 },
        width = 800 - margin.left - margin.right,
        height = 500 - margin.top - margin.bottom;

    // Scales
    const x = d3.scaleLinear()
        .domain([0, d3.max(jobRoleData, d => d.Count_High + d.Count_Medium + d.Count_Low)])
        .range([0, width]);

    const y = d3.scaleBand()
        .domain(jobRoleData.map(d => d.Job_Role))
        .range([0, height])
        .padding(0.2);

    const color = d3.scaleOrdinal()
        .domain(["High", "Medium", "Low"])
        .range(["#1f77b4", "#6baed6", "#aec7e8"]); 

    // Creating SVG container
    const svg = d3.select("#stress-level-visualization")
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .append("g")
        .attr("transform", `translate(${margin.left}, ${margin.top})`);

    // Adding axes
    const xAxis = svg.append("g").attr("transform", `translate(0, ${height})`).call(d3.axisBottom(x));
    const yAxis = svg.append("g").call(d3.axisLeft(y));

    // Axis labels
    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height + 40)
        .attr("text-anchor", "middle")
        .attr("font-size", "14px")
        .text("Count of Stress Levels");

    svg.append("text")
        .attr("x", -height / 2)
        .attr("y", -margin.left + 40)
        .attr("text-anchor", "middle")
        .attr("transform", "rotate(-90)")
        .attr("font-size", "14px")
        .text("Job Role");

    // Adding bars
    const bars = svg.selectAll(".bar-group")
        .data(jobRoleData)
        .enter()
        .append("g")
        .attr("class", "bar-group")
        .attr("transform", d => `translate(0, ${y(d.Job_Role)})`);

    bars.append("rect")
        .attr("class", "bar-high")
        .attr("x", 0)
        .attr("width", d => x(d.Count_High))
        .attr("height", y.bandwidth() / 3)
        .attr("fill", color("High"))
        .append("title") // Tooltip
        .text(d => `High: ${d.Count_High}`);

    bars.append("rect")
        .attr("class", "bar-medium")
        .attr("x", d => x(d.Count_High))
        .attr("width", d => x(d.Count_Medium))
        .attr("y", y.bandwidth() / 3)
        .attr("height", y.bandwidth() / 3)
        .attr("fill", color("Medium"))
        .append("title") // Tooltip
        .text(d => `Medium: ${d.Count_Medium}`);

    bars.append("rect")
        .attr("class", "bar-low")
        .attr("x", d => x(d.Count_High + d.Count_Medium))
        .attr("width", d => x(d.Count_Low))
        .attr("y", (2 * y.bandwidth()) / 3)
        .attr("height", y.bandwidth() / 3)
        .attr("fill", color("Low"))
        .append("title") // Tooltip
        .text(d => `Low: ${d.Count_Low}`);

    // Adding legend
    const legend = svg.append("g").attr("transform", `translate(${width + 10}, 20)`);

    const legendItems = legend.selectAll(".legend-item")
        .data(color.domain())
        .enter()
        .append("g")
        .attr("class", "legend-item")
        .attr("transform", (d, i) => `translate(0, ${i * 20})`);

    legendItems.append("rect")
        .attr("x", 0)
        .attr("y", 0)
        .attr("width", 18)
        .attr("height", 18)
        .attr("fill", d => color(d));

    legendItems.append("text")
        .attr("x", 25)
        .attr("y", 9)
        .attr("dy", ".35em")
        .style("text-anchor", "start")
        .text(d => `${d} Stress`);
});
