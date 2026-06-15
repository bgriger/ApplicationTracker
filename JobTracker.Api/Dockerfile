# ---- Build stage ----
# Full SDK image, used only to compile the app
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

# Copy csproj files first and restore — this layer caches unless
# dependencies change, so rebuilds are faster
COPY JobTracker.sln .
COPY JobTracker.Api/JobTracker.Api.csproj JobTracker.Api/
COPY JobTracker.Infrastructure/JobTracker.Infrastructure.csproj JobTracker.Infrastructure/
RUN dotnet restore JobTracker.Api/JobTracker.Api.csproj

# Copy the rest of the source and publish a release build
COPY . .
RUN dotnet publish JobTracker.Api/JobTracker.Api.csproj -c Release -o /app/publish

# ---- Runtime stage ----
# Slim ASP.NET runtime image — no SDK, much smaller
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .

# the app listens on port 8080 inside the container
EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080

ENTRYPOINT ["dotnet", "JobTracker.Api.dll"]