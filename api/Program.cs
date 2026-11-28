using api.Data;
using api.Endpoints;
using api.Entities;
using api.Services;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

//Add your DB context as a service, and make it use PostgreSQL
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection"))
);

//Add Identity API endpoints for your AppUser entity. Add to them EF core that uses your AppDbContext to communicate with the DB 
builder.Services.AddIdentityApiEndpoints<AppUser>().AddEntityFrameworkStores<AppDbContext>();

//Add CORS (Cross-Origin Resource Sharing) configurations to allow my webserver to send me API requests
var allowedOrigins = builder.Configuration["AllowedOrigins"]?.Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries)
    ?? ["http://127.0.0.1:3000", "http://localhost:3000"];

builder.Services.AddCors(
    options =>
        options.AddPolicy("WebApp", policy => policy.WithOrigins(allowedOrigins)
                                                    .AllowAnyHeader().AllowAnyMethod().AllowCredentials())
);

if (!builder.Environment.IsDevelopment())
{
    builder.Services.ConfigureApplicationCookie(options =>
    {
        options.Cookie.SameSite = SameSiteMode.None;
        options.Cookie.SecurePolicy = CookieSecurePolicy.Always;
    });
}

builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders =
        ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownIPNetworks.Clear();
    options.KnownProxies.Clear();
});


//Add Authentication and Authorisation
builder.Services.AddAuthorization();

//Add Notification service
builder.Services.AddScoped<NotificationService>();

//--------------------------------------------
var app = builder.Build();
//--------------------------------------------

// right after builder.Build(), before everything else:
app.UseForwardedHeaders();

app.UseCors("WebApp");
app.UseAuthentication();
app.UseAuthorization();
app.MapIdentityApi<AppUser>();

app.MapGet("/", () => "Hello World!");

app.MapAuthEndpoints();
app.MapErrandEndpoints();
app.MapInterestEndpoints();
app.MapNotificationEndpoints();



//--------------------------------------------
app.Run();
//--------------------------------------------

