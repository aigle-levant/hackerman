$env:PATH = "C:\Program Files\Eclipse Adoptium\jdk-21.0.3.9-hotspot\bin;$env:PATH"
java -version
javac -version

# Package backend/web into hackathon.war
jar -cvf backend\build\hackathon.war -C backend\web .


# Copy WAR to Tomcat's webapps folder
Copy-Item "backend\build\hackathon.war" "C:\Program Files (x86)\Apache Software Foundation\Tomcat 10.1\webapps\hackathon.war" -Force


Get-Content -Raw "database\schema.sql" | & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p

Get-Content -Raw "database\sample_data.sql" | & "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p


& "C:\Program Files\MySQL\MySQL Server 8.0\bin\mysql.exe" -u root -p -D hackathon_db -e "SHOW TABLES; DESCRIBE hackathons; DESCRIBE teams; DESCRIBE team_members;"