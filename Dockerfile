
FROM maven:3.9.9-eclipse-temurin-21 AS build

WORKDIR /app

COPY . .

RUN chmod +x mvnw && ./mvnw -B -DskipTests package

RUN keytool -importcert -alias isrgrootx1 \
    -file src/main/resources/isrgrootx1.pem \
    -keystore /app/tidb-truststore.p12 \
    -storetype PKCS12 \
    -storepass changeit \
    -noprompt

FROM eclipse-temurin:21-jre

WORKDIR /app

COPY --from=build /app/target/*.jar app.jar

COPY --from=build /app/tidb-truststore.p12 /app/tidb-truststore.p12

EXPOSE 8081

ENTRYPOINT ["java", "-jar", "app.jar"]
