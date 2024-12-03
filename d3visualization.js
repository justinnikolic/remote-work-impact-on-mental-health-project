// Load the data from the CSV file
d3.csv("Impact_of_Remote_Work_on_Mental_Health.csv").then(function(data) {
    // Aggregate the data: Count stress levels by work location and industry
    const stressByIndustry = d3.rollups(
        data,
        v => d3.rollups(
            v,
            innerV => ({
                High: d3.sum(innerV, d => d.Stress_Level === "High" ? 1 : 0),
                Medium: d3.sum(innerV, d => d.Stress_Level === "Medium" ? 1 : 0),
                Low: d3.sum(innerV, d => d.Stress_Level === "Low" ? 1 : 0)
            }),
            d => d.Work_Location
        ),
        d => d.Industry  // Group by industry
    );

    // Log the aggregated data to inspect
    console.log("Aggregated Data by Industry: ", stressByIndustry);

    // Set up dimensions and margins for the chart
    const margin = { top: 30, right: 150, bottom: 80, left: 100 },
          width = 1200 - margin.left - margin.right,  // Increased width to accommodate all industries
          height = 400 - margin.top - margin.bottom;

    // Create the SVG container for the combined chart
    const svg = d3.select("#chart-container")
      .append("svg")
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", "translate(" + margin.left + "," + margin.top + ")");

    // Set up the x scale to account for industry and work location
    const x0 = d3.scaleBand()
      .domain(stressByIndustry.map(d => d[0]))  // Use all industries
      .range([0, width])
      .padding(0.2);  // Padding between industry groups

    const x1 = d3.scaleBand()
      .domain(["Remote", "Hybrid", "Onsite"])  // Work locations
      .range([0, x0.bandwidth()])
      .padding(0.05);  // Padding between bars in the same industry group

    const y = d3.scaleLinear()
      .domain([0, d3.max(stressByIndustry, d => d3.max(d[1], dd => dd[1].High + dd[1].Medium + dd[1].Low))])
      .nice()
      .range([height, 0]);

    const color = d3.scaleOrdinal()
      .domain(["High", "Medium", "Low"])
      .range(["#084b83", "#42bfdd", "#bbe6e4"]);

    // Stack data for each work location and stress level for each industry
    const stack = d3.stack()
      .keys(["High", "Medium", "Low"])
      .order(d3.stackOrderNone)
      .offset(d3.stackOffsetNone);

    // We need to restructure the data to include the work location in the stacked data
    const stackedData = stressByIndustry.map(industryData => {
        return {
            industry: industryData[0],
            data: stack(
                industryData[1].map(d => {
                    return { ...d[1], Work_Location: d[0] };  // Add Work_Location to each data entry
                })
            )
        };
    });

    // Log the stacked data for inspection
    console.log("Stacked Data for Combined Chart: ", stackedData);

    // Create the bars for each industry
    svg.selectAll(".industry")
      .data(stackedData)
      .enter().append("g")
      .attr("class", "industry")
      .attr("transform", d => "translate(" + x0(d.industry) + ",0)")  // Position industry groups
      .selectAll(".bar")
      .data(d => d.data)
      .enter().append("g")
      .attr("class", "bar")
      .attr("fill", d => color(d.key))
      .selectAll("rect")
      .data(d => d)
      .enter().append("rect")
      .attr("x", d => x1(d.data.Work_Location))  // Position bars within industry group
      .attr("y", d => y(d[1]))  // y position of each stacked bar segment
      .attr("height", d => y(d[0]) - y(d[1])) // Correct height calculation
      .attr("width", x1.bandwidth())  // Ensure equal bar width within industry group

    // Add x-axis for the industry groups
    svg.append("g")
      .attr("transform", "translate(0," + height + ")")
      .call(d3.axisBottom(x0));

    svg.append("text")
      .attr("x", width / 2)
      .attr("y", height + 50)
      .attr("text-anchor", "middle")
      .text("Industry");

    // Add x-axis for work locations (Remote, Hybrid, Onsite) within each industry
    svg.append("g")
      .selectAll(".x1-axis")
      .data(stackedData)
      .enter().append("g")
      .attr("transform", d => "translate(" + x0(d.industry) + ",-15)")  // Position work locations under industry groups
      .each(function(d) {
          d3.select(this).call(d3.axisBottom(x1));
      });

    // Add y-axis for count of employees
    svg.append("g")
      .call(d3.axisLeft(y));

    svg.append("text")
      .attr("x", -height / 2)
      .attr("y", -40)
      .attr("text-anchor", "middle")
      .attr("transform", "rotate(-90)")
      .text("Count of Employees");

    // Add title for the combined chart
    svg.append("text")
      .attr("x", width / 2)
      .attr("y", -17)
      .attr("text-anchor", "middle")
      .attr("font-size", "16px")
      .text("Work Location vs. Stress Level by Industry");

    // Add a legend
    const legend = svg.append("g")
      .attr("transform", "translate(" + (width + 20) + ", 20)");

    const legendItems = legend.selectAll(".legend-item")
      .data(color.domain())
      .enter().append("g")
      .attr("class", "legend-item")
      .attr("transform", (d, i) => "translate(0," + i * 20 + ")");

    legendItems.append("rect")
      .attr("width", 18)
      .attr("height", 18)
      .attr("fill", color);

    legendItems.append("text")
      .attr("x", 25)
      .attr("y", 9)
      .attr("dy", ".35em")
      .style("text-anchor", "start")
      .text(d => d);
});
